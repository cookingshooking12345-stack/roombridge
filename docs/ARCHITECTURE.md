# Architecture — RoomBridge

## High-level architecture

```
Browser (Next.js 15 + React 19)
  ├── app/page.tsx              — Chat UI (join screen + chat room)
  ├── app/api/rooms/create      — Server route: create room (bcrypt hash)
  ├── app/api/rooms/join        — Server route: join room (verify password)
  ├── lib/supabase-browser.ts   — Supabase client (anon key, browser)
  └── lib/supabase-admin.ts     — Supabase admin client (service role key)

Supabase Platform
  ├── Auth                      — Anonymous sign-in
  ├── PostgreSQL + RLS          — rooms, room_members, messages tables
  ├── Realtime                  — Private channels (room:<uuid>), broadcasts (typing)
  └── Storage                   — Private chat-images bucket (5 MB, image MIME types)

Edge Functions
  └── cleanup-expired           — Deletes expired images, then expired messages (72h)
```

## Data model

| Table | Key columns | Purpose |
|---|---|---|
| `rooms` | id, name, password_hash, created_at | Chat rooms with unique names |
| `room_members` | room_id, user_id, username, joined_at | Membership linking users to rooms |
| `messages` | id, room_id, user_id, username, content, image_path, created_at | Chat messages with optional image |

## Security boundaries

- Service-role key is server-only; never exposed to client
- RLS policies restrict access to room members only
- Rooms are managed server-side; no client RLS policies on `rooms`
- Image upload/download restricted to room members via Storage RLS
- Realtime channels are private; only room members can subscribe/publish
- No E2EE — Supabase and operator can access plaintext until expiry

## Planned component: AdBanner

- Presentational component receiving `ad` config object
- Renders above the message composer in `app/page.tsx`
- Does not own chat state or modify messages
- Click handler opens validated `destinationUrl` in new tab
- Close control dismisses banner without side effects on chat
