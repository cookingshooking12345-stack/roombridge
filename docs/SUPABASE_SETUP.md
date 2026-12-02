# Supabase setup — every script and step

Do these in order. The app does not work until the SQL has been applied, anonymous sign-in is on, and the three env values exist. This file is the operator checklist. It is not evidence that a live project has already been set up.

Scripts in this repo:

| Script | Where you run it | Do this? |
|---|---|---|
| `supabase/schema.sql` | Supabase SQL Editor, once, on a fresh project | Yes. Whole file. |
| `supabase/functions/cleanup-expired/index.ts` | Deploy as an Edge Function | Yes, if photos must be deleted too. |
| `public.delete_expired_chat_messages()` | Created by `schema.sql`. Do not schedule it if the Edge Function is scheduled. | No, not both. |

## 1. Create the project

1. Open https://supabase.com and create a project.
2. Wait until the database is ready.
3. Pick a region and a database password. Store the database password in a password manager. The app does not use that password. Supabase uses it for the database.

## 2. Turn on anonymous sign-in

The chat has no email account. The browser calls `signInAnonymously()`.

1. Dashboard → **Authentication** → **Providers** → **Anonymous Sign-Ins**.
2. Enable it.
3. Before a public launch, also turn on CAPTCHA / rate limits in Auth settings. The app does not do that for you.

If this is off, the UI error is `Anonymous sign-ins are disabled`.

## 3. Run the schema script

1. Dashboard → **SQL Editor** → **New query**.
2. Paste the entire file `supabase/schema.sql`.
3. Run it once.

That script does all of the following. Do not run the pieces separately unless a later step failed and you are fixing that piece.

- Enables `pgcrypto`.
- Creates `public.rooms`, `public.room_members`, `public.messages`.
- Adds indexes on messages.
- Enables row level security on those three tables.
- Leaves `rooms` with no client policies. Only the service-role key, used by the Next.js routes, can create and read rooms.
- Lets a signed-in user read and delete only their own membership row.
- Lets a room member read messages in that room, and insert a message only as themselves with their membership username.
- Creates the private Storage bucket `chat-images`: not public, 5 MB limit, MIME types jpeg, png, webp, gif, avif.
- Lets a room member upload and read images only under that room's folder.
- Lets a user delete only image objects they own.
- Lets a room member subscribe and broadcast on Realtime topic `room:<uuid>`.
- Creates `public.delete_expired_chat_messages()`. This SQL function deletes message rows older than 72 hours. It does not delete Storage files. Execute rights are revoked from `public`, `anon`, and `authenticated`.

The bottom of `schema.sql` has a commented example:

```sql
-- select cron.schedule('roombridge-expire-messages', '*/15 * * * *', 'select public.delete_expired_chat_messages();');
```

Leave that commented. Do not run it if you deploy the Edge Function in step 6. Scheduling both deletes the message row before the function can find the photo path.

## 4. Copy the API keys

Dashboard → **Project Settings** → **API**.

Create `.env.local` from `.env.example` and fill:

| Env name | Copy from Supabase | Where it may go |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Browser and server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key, or the legacy anon key | Browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key, or the legacy service-role key | Server only |

Never put the service-role key in a `NEXT_PUBLIC_` name, in client code, or in a screenshot. The Next.js create and join routes use it to hash-check the room password and write membership. The browser must not have it.

Local run, after the env file exists:

```bash
npm install
npm run dev
```

Open http://localhost:3000. Join the same room from a second browser or incognito window.

On Vercel, add the same three variables in the project settings, then redeploy. SQL and the Edge Function are not deployed by Vercel.

`npm run build` in this repo fails with `supabaseUrl is required` if those variables are missing at build time. That is expected until step 4 is done.

## 5. Realtime

1. Dashboard → **Realtime**.
2. Allow private channels. The client subscribes to `room:<room uuid>` with `private: true`.
3. Do not make those room channels public.

`schema.sql` already adds the `realtime.messages` policies. If subscribe fails with a permission error, rerun `schema.sql` and confirm the user joined the room. A user who is not in `room_members` must not receive that room.

## 6. Cleanup Edge Function — photos and messages

Use this as the only scheduled cleanup. It deletes Storage objects first, then message rows older than 72 hours.

### 6.1 Fix the function auth setting

`supabase/config.toml` currently has:

```toml
[functions.cleanup-expired]
verify_jwt = true
```

The function does not expect a user JWT. It expects `Authorization: Bearer <CLEANUP_SECRET>`. If `verify_jwt` stays true, Supabase rejects the cron call before your secret check runs.

Set it to false before deploy:

```toml
[functions.cleanup-expired]
verify_jwt = false
```

The function still returns 401 when the secret is missing or wrong.

### 6.2 Deploy

Install the Supabase CLI and log in. From the project root, link this repo to the Supabase project, then:

```bash
supabase functions deploy cleanup-expired
supabase secrets set CLEANUP_SECRET="a-long-random-secret" SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
```

Generate `CLEANUP_SECRET` yourself. It is not one of the three app env vars. Do not commit it.

If the function runtime does not already inject them, also set:

```bash
supabase secrets set SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are read by the function. `CLEANUP_SECRET` is the cron password.

### 6.3 Schedule it every 15 minutes

Dashboard → **Edge Functions** → `cleanup-expired` → schedule, or use Scheduled Functions / Cron.

- Method: `POST`
- Schedule: `*/15 * * * *`
- Header: `Authorization: Bearer <CLEANUP_SECRET>`
- No body required

A successful response looks like:

```json
{ "deletedMessages": 0, "deletedImages": 0 }
```

`POST` with a wrong or missing bearer returns 401. Any other method returns 405.

Do not also schedule `public.delete_expired_chat_messages()`.

## 7. What you do not run

- Do not create the tables by hand if `schema.sql` succeeded.
- Do not add client RLS policies on `public.rooms`. Room create and password check stay on the server.
- Do not make the `chat-images` bucket public.
- Do not delete rows in `storage.objects` yourself. The Edge Function must call the Storage API.
- Do not put ad configuration in Supabase. The banner is `lib/ads.ts`, not a database table.
- Do not treat this as end-to-end encryption. Supabase can read messages and photos until they expire.

## 8. Check that it worked

1. Anonymous sign-in works. The join screen gets past "Connecting securely".
2. Create a room. A row appears in `public.rooms`. `password_hash` is a bcrypt string, not the password you typed.
3. Join from a second browser. Both users have a row in `public.room_members` for that room.
4. Send a text message. It appears in the other browser without refresh.
5. Upload a photo under 5 MB. The object is in bucket `chat-images`, path starting with the room id. The other member can open it. A stranger cannot.
6. Leave the room. That user's membership row is gone. The other user remains.
7. Call the cleanup function with the bearer secret. It returns JSON, not 401.

SQL you can run yourself in the SQL Editor to look, not to mutate:

```sql
select id, name, created_at from public.rooms order by created_at desc limit 20;
select room_id, user_id, username, joined_at from public.room_members order by joined_at desc limit 20;
select id, room_id, username, created_at, image_path is not null as has_photo
from public.messages
order by created_at desc
limit 20;
```

Do not select `password_hash` into a ticket, chat, or screenshot.

## 9. If a step fails

| What you see | What to do |
|---|---|
| `Anonymous sign-ins are disabled` | Step 2. |
| `supabaseUrl is required` on build | Step 4. Restart the dev server after saving `.env.local`. |
| `new row violates row-level security` | Rerun `schema.sql`. Confirm the browser has an anonymous session and a membership row. |
| Realtime subscription denied | Step 5, then rerun `schema.sql`. Confirm both users joined the same room id. |
| Image upload denied | Bucket `chat-images` exists and is private. Path must start with the room uuid. User must be a member. |
| Cleanup returns 401 | Bearer must be exactly `CLEANUP_SECRET`. `verify_jwt` must be false. |
| Photos remain after messages disappear | The SQL cron was scheduled as well. Unschedule `roombridge-expire-messages`. Keep only the Edge Function. |
| Room name already exists | Names are unique and case-sensitive. Join that room or pick another name. |
