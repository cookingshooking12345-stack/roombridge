# RoomBridge — private temporary chat

A Next.js + TypeScript + Supabase starter for password-protected chat rooms. It supports anonymous Supabase Auth sessions, room creation/joining, live database messages, typing broadcasts, emoji, image uploads and a 72-hour retention workflow.

## Stack
- Next.js 15 / React 19 / TypeScript
- Supabase Auth (anonymous sign-in), Postgres + RLS, Realtime, private Storage
- bcrypt password hashing in server routes

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. In **Authentication → Providers → Anonymous Sign-Ins**, enable anonymous sign-ins.
3. In **SQL Editor**, run the complete `supabase/schema.sql` script.
4. In **Project Settings → API**, copy the project URL and publishable key (or legacy anon key). Copy the secret/service-role key for server use only.
5. In **Realtime settings**, ensure private channels are allowed. Do not enable public access for this app's room channels.

## 2. Configure and run
```bash
cp .env.example .env.local
npm install
npm run dev
```
Fill `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key can be used in this variable)
- `SUPABASE_SERVICE_ROLE_KEY` (or secret key with equivalent admin access)

Open http://localhost:3000. Use a different browser/incognito window to test a second user joining the same room.

## 3. Retention: messages AND photos
Use the included Edge Function as the single cleanup job so it can delete expired photo objects first and then delete their message rows. **Do not also schedule the SQL-only cleanup function**: that would remove the database references before the Edge Function can find and delete the corresponding photos. The SQL function is provided only as an alternative if you choose message-only cleanup (it does not delete Storage objects).

Photo files live in Supabase Storage and must be removed through the Storage API (not by deleting `storage.objects` rows directly). Deploy the included Edge Function and schedule it every 15 minutes using Supabase Cron / Scheduled Functions:
```bash
supabase functions deploy cleanup-expired
supabase secrets set CLEANUP_SECRET="a-long-random-secret" SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
```
Set the function's `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` secrets if your deployment does not inject the standard Supabase function secrets. Invoke it on a 15-minute schedule with header `Authorization: Bearer <CLEANUP_SECRET>`. The function removes expired image objects first, then expired message rows. The Edge Function is the intended cleanup path and deletes both photos and message rows in the correct order.

## 4. Important security / operational notes
- The service-role key is used only by Next.js route handlers. Never add it to a `NEXT_PUBLIC_` variable or client code.
- Room names are unique and case-sensitive. Passwords must be at least 8 characters; bcrypt hashes are stored, not plaintext passwords.
- Anonymous Auth is used because the requested UX has no email/password account. Enable CAPTCHA / rate limits before public launch; room creation and password-guessing endpoints should also be rate-limited at the edge.
- The UI displays the latest 300 messages within the last 72 hours. Database cleanup runs every 15 minutes, so physical deletion occurs within approximately 72h–72h15m, not at the exact millisecond.
- This is not end-to-end encrypted. Supabase and the project operator can technically access stored messages and uploaded photos until they expire. Do not market it as E2EE.
- Typing indicators are ephemeral Realtime broadcasts and are not written to the messages table.
- Image limit: 5 MB; MIME types restricted in the Storage bucket.

## 5. Deploy to Vercel
Import the repository into Vercel, select Next.js, add the three environment variables above, and deploy. Keep the service-role key server-only. The SQL and Edge Function are deployed separately to Supabase.

## Troubleshooting
- `Anonymous sign-ins are disabled`: enable Anonymous Sign-Ins in Supabase Auth settings.
- `new row violates row-level security`: rerun `supabase/schema.sql` and confirm the client has a valid anonymous session and joined the room.
- Realtime subscription denied: check the private-channel policies on `realtime.messages` and ensure the user joined successfully.
- Image upload denied: check Storage bucket `chat-images` and its room-member policies.
