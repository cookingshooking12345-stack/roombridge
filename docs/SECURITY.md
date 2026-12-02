# Security review — RoomBridge

Reviewed: 2026-11-28. Scope: chat page, ad banner, room create/join routes, schema, cleanup function. This is a code review, not a live penetration test.

## Findings

| Severity | Finding | Status |
|---|---|---|
| High | Service-role key must stay server-only. It is read in `lib/supabase-admin.ts` and is not a `NEXT_PUBLIC_` name. | Required of the operator. See `docs/SUPABASE_SETUP.md`. |
| Medium | `cleanup-expired` had `verify_jwt = true` while the function checks `CLEANUP_SECRET`, not a user JWT. | Fixed in `supabase/config.toml`: `verify_jwt = false`. The function still returns 401 without the secret. |
| Medium | Room create and join are not rate-limited in this repo. | Open. Add edge rate limits before a public launch. |
| Low | Ad and chat images use `<img>`, not `next/image`, because the host is not known at build time. | Accepted. URLs are still https-only for ads. |
| Info | This is not end-to-end encrypted. Supabase can read messages and photos until the 72-hour cleanup. | Documented. Do not market it as E2EE. |

## Ad banner

- Destination and image URLs must be `https` with no username or password. `javascript:` and empty URLs do not render.
- Ad text is rendered as React text, not HTML.
- The banner receives only the ad object. It does not read messages, passwords, or usernames.
- External links use `target="_blank"` and `rel="noopener noreferrer"`.
- The current ad in `lib/ads.ts` points at `https://example.com/roombridge`. That pays nothing.

## Room routes

- Passwords are hashed with bcrypt before insert. The create response selects `id,name` only.
- Join checks the bearer token with `admin.auth.getUser` before reading the room.
- A wrong password does not upsert a membership. Covered by `app/api/rooms/rooms.route.test.ts`.
- The join response builds `{ id, name }` and does not return `password_hash`.

## Not verified

- Live RLS against a Supabase project.
- Storage upload from a non-member.
- Cleanup cron on a schedule.
