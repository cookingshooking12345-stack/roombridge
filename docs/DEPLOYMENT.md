# Deployment

The Next.js app and the Supabase project are deployed separately.

## App

1. Finish `docs/SUPABASE_SETUP.md` first. The build can compile without keys, but the running app throws if `NEXT_PUBLIC_SUPABASE_URL` or the keys are missing when a client is first used.
2. Import the repo into Vercel. Framework: Next.js.
3. Set these environment variables. Do not prefix the service-role key with `NEXT_PUBLIC_`.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

4. Deploy. `npm run build` passed locally on 2026-11-28 after the clients were created on first use instead of at import.

## Supabase

Follow `docs/SUPABASE_SETUP.md`.

- Run `supabase/schema.sql` once.
- Enable anonymous sign-in.
- Allow private Realtime channels.
- Deploy `cleanup-expired` with `verify_jwt = false` and schedule it every 15 minutes.
- Do not also schedule `public.delete_expired_chat_messages()`.

## Not done from this machine

No Vercel project was created. No Supabase project was linked. A deploy is not confirmed.
