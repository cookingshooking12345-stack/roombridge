-- RoomBridge schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 3 and 40),
  password_hash text not null,
  created_at timestamptz not null default now(),
  showads boolean not null default true
);

create table if not exists public.room_members (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null,
  username text not null check (char_length(username) between 1 and 24),
  joined_at timestamptz not null default now(),
  last_active_at timestamptz,
  primary key (room_id, user_id)
);
alter table public.room_members add column if not exists last_active_at timestamptz;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null,
  username text not null check (char_length(username) between 1 and 24),
  content text check (content is null or char_length(content) <= 4000),
  image_path text,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  constraint message_has_content check (nullif(trim(content), '') is not null or image_path is not null)
);
alter table public.messages add column if not exists reply_to_id uuid references public.messages(id) on delete set null;
alter table public.messages add column if not exists reply_username text;
alter table public.messages add column if not exists reply_excerpt text;
alter table public.messages drop constraint if exists reply_excerpt_len;
alter table public.messages add constraint reply_excerpt_len check (reply_excerpt is null or char_length(reply_excerpt) <= 120);

-- Copy the quote at insert time. Later edits or deletes of the original do not change it.
-- ON DELETE SET NULL may clear reply_to_id; the copied quote stays.
create or replace function public.freeze_message_reply()
returns trigger language plpgsql set search_path = public as $$
declare parent public.messages%rowtype;
begin
  -- Normal sends, edits, and expiry deletes must not depend on reply data.
  if tg_op = 'UPDATE' then
    if new.reply_to_id is null and old.reply_to_id is not null then
      new.reply_username := old.reply_username;
      new.reply_excerpt := old.reply_excerpt;
      return new;
    end if;
    new.reply_to_id := old.reply_to_id;
    new.reply_username := old.reply_username;
    new.reply_excerpt := old.reply_excerpt;
    return new;
  end if;
  if new.reply_to_id is null then
    new.reply_username := null;
    new.reply_excerpt := null;
    return new;
  end if;
  select * into parent from public.messages where id = new.reply_to_id;
  if not found or parent.room_id is distinct from new.room_id or parent.reply_to_id is not null then
    raise exception 'Can only reply to an original message in this room';
  end if;
  new.reply_username := parent.username;
  new.reply_excerpt := case when nullif(trim(parent.content), '') is not null then left(trim(parent.content), 120) else 'Photo' end;
  return new;
exception
  when others then
    if tg_op = 'UPDATE' or new.reply_to_id is null then
      return new;
    end if;
    raise;
end;
$$;
drop trigger if exists messages_freeze_reply on public.messages;
create trigger messages_freeze_reply before insert or update on public.messages
for each row execute function public.freeze_message_reply();

create index if not exists messages_room_created_idx on public.messages(room_id, created_at desc);
create index if not exists messages_expiry_idx on public.messages(created_at);

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.messages enable row level security;

-- Rooms are only read/written by the server's service key. No client policies on rooms.
-- A client can see its own membership rows; room members can see messages in their room.
drop policy if exists "members can read own memberships" on public.room_members;
create policy "members can read own memberships" on public.room_members for select to authenticated using (user_id = auth.uid());
-- Same-table policy would recurse. This definer function is the safe read for another member's last activity.
create or replace function public.member_last_active(p_room uuid, p_user uuid)
returns timestamptz language sql security definer set search_path = public stable as $$
  select rm.last_active_at from public.room_members rm
  where rm.room_id = p_room and rm.user_id = p_user
    and exists (select 1 from public.room_members me where me.room_id = p_room and me.user_id = auth.uid());
$$;
revoke all on function public.member_last_active(uuid, uuid) from public, anon;
grant execute on function public.member_last_active(uuid, uuid) to authenticated;
drop policy if exists "members can leave own rooms" on public.room_members;
create policy "members can leave own rooms" on public.room_members for delete to authenticated using (user_id = auth.uid());
drop policy if exists "members can join rooms" on public.room_members;
create policy "members can join rooms" on public.room_members for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "room members read messages" on public.messages;
create policy "room members read messages" on public.messages for select to authenticated using (
  exists (select 1 from public.room_members rm where rm.room_id = messages.room_id and rm.user_id = auth.uid())
);
drop policy if exists "room members send as themselves" on public.messages;
create policy "room members send as themselves" on public.messages for insert to authenticated with check (
  user_id = auth.uid() and exists (
    select 1 from public.room_members rm where rm.room_id = messages.room_id and rm.user_id = auth.uid() and rm.username = messages.username
  )
);
drop policy if exists "room members update as themselves" on public.messages;
create policy "room members update as themselves" on public.messages for update to authenticated with check (
  user_id = auth.uid() and exists (
    select 1 from public.room_members rm where rm.room_id = messages.room_id and rm.user_id = auth.uid() and rm.username = messages.username
  )
);
drop policy if exists "room members delete as themselves" on public.messages;
create policy "room members delete as themselves" on public.messages for delete to authenticated using (
  user_id = auth.uid() and exists (
    select 1 from public.room_members rm where rm.room_id = messages.room_id and rm.user_id = auth.uid() and rm.username = messages.username
  )
);

-- Private image bucket. 5 MB limit; allow common image formats only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-images', 'chat-images', false, 5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict (id) do update set public=false, file_size_limit=5242880, allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "room members upload images" on storage.objects;
create policy "room members upload images" on storage.objects for insert to authenticated with check (
  bucket_id = 'chat-images' and exists (
    select 1 from public.room_members rm where rm.room_id::text = (storage.foldername(name))[1] and rm.user_id = auth.uid()
  )
);
drop policy if exists "room members read images" on storage.objects;
create policy "room members read images" on storage.objects for select to authenticated using (
  bucket_id = 'chat-images' and exists (
    select 1 from public.room_members rm where rm.room_id::text = (storage.foldername(name))[1] and rm.user_id = auth.uid()
  )
);
drop policy if exists "room members delete own images" on storage.objects;
create policy "room members delete own images" on storage.objects for delete to authenticated using (
  bucket_id = 'chat-images' and owner_id = auth.uid()::text
);

-- Allow private Realtime Broadcast/Presence topics only to members of that room.
-- Client channel topic format: room:<uuid>
drop policy if exists "room members receive realtime" on realtime.messages;
create policy "room members receive realtime" on realtime.messages for select to authenticated using (
  exists (select 1 from public.room_members rm where rm.room_id::text = split_part(realtime.topic(), ':', 2) and rm.user_id = auth.uid())
);
drop policy if exists "room members send realtime" on realtime.messages;
create policy "room members send realtime" on realtime.messages for insert to authenticated with check (
  exists (select 1 from public.room_members rm where rm.room_id::text = split_part(realtime.topic(), ':', 2) and rm.user_id = auth.uid())
);

-- Delete expired message rows. Schedule this function every 15 minutes with pg_cron.
create or replace function public.delete_expired_chat_messages()
returns bigint language plpgsql security definer set search_path = public
as $$
declare deleted_count bigint;
begin
  delete from public.messages where created_at < now() - interval '72 hours';
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;
revoke all on function public.delete_expired_chat_messages() from public, anon, authenticated;

-- Trim messages per room, keeping only the last 30 messages per room.
create or replace function public.trim_messages_per_room()
returns bigint language plpgsql security definer set search_path = public
as $$
declare deleted_count bigint;
begin
  delete from public.messages m
  where m.created_at < (
    select created_at from public.messages m2
    where m2.room_id = m.room_id
    order by created_at desc
    limit 1 offset 29
  );
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;
revoke all on function public.trim_messages_per_room() from public, anon, authenticated;

-- Enable pg_cron in Dashboard > Database > Extensions, then run:
-- select cron.schedule('roombridge-expire-messages', '*/15 * * * *', 'select public.delete_expired_chat_messages();');
-- select cron.schedule('roombridge-trim-messages', '*/15 * * * *', 'select public.trim_messages_per_room();');

-- Schedule the cleanup-expired Edge Function every 5 minutes via pg_cron + pg_net.
-- Enable both extensions in Dashboard > Database > Extensions first:
--   create extension if not exists pg_cron;
--   create extension if not exists pg_net;
-- Set your cleanup secret below (must match CLEANUP_SECRET in the Edge Function env vars),
-- replacing 'YOUR_CLEANUP_SECRET_HERE':
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule(
  'cleanup-expired-every-48-hours',
  '0 */48 * * *',
  $$
  select net.http_post(
    url := 'https://vcisrvlcdbvhtktpbybr.functions.supabase.co/functions/v1/rapid-handler',
    headers := jsonb_build_object(
      'Content-Type', 'application/json'
    )
  );
  $$
);
