# ZM4-0035 — Cleanup expired edge function: trim to latest 30 messages per room

**Ticket ID:** ZM4-0035
**Title:** Cleanup expired edge function: trim to latest 30 messages per room
**Creation date:** 2026-12-02
**Priority:** high
**Type:** bug
**Status:** [-] In Progress

## Description and expected outcome

The `cleanup-expired` Supabase Edge Function (`supabase/functions/cleanup-expired/index.ts`) only deleted messages older than 72 hours but never trimmed each room to the latest 30 messages. Rooms could grow unbounded over time.

The `trim_messages_per_room()` SQL function already exists in `supabase/schema.sql` (lines 115-132) — it deletes messages per room older than the 30th most recent `created_at`. The edge function just never called it.

Added a `db.rpc('trim_messages_per_room')` call after the expiry delete so each room keeps only its latest 30 messages.

## Acceptance criteria

- Edge function calls `trim_messages_per_room()` RPC after expiry delete
- Trim errors return 500 with error message
- Response includes `trimmedMessages` count
- TypeScript/lint/build pass (if applicable to edge function)

## Dependencies and affected files

- `supabase/functions/cleanup-expired/index.ts` — added trim RPC call
- `supabase/schema.sql` — `trim_messages_per_room()` already exists (lines 115-132), no change needed

## Env variables needed by the deployed function

| Variable | Where to find |
|---|---|
| `SUPA_URL` | Supabase Dashboard → Settings → API → Project URL |
| `SUPA_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API → `service_role` secret |
| `CLEANUP_SECRET` | You define this — any random string. Set in Supabase Dashboard → Edge Functions → Environment variables |

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| Read review | Manual review of edge function | PASSED — trim RPC call added |

## Role-Based Progress

- [x] Developer Role — added `db.rpc('trim_messages_per_room')` call
- [x] QA Role — manual review confirms logic matches schema.sql function intent
- [x] Security Role — N/A (uses existing authenticated RPC)
- [x] Code Review Role — minimal, focused change
- [x] Unit Testing Role — N/A (edge function, no test infra)

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — trim RPC called, errors handled, count returned.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [ ] QA verification passed — N/A (edge function)
- [x] Security review completed — N/A.
- [x] Code Review Role — minimal, focused change.
- [ ] Relevant unit tests passed — N/A.
- [ ] Build and static analysis passed — N/A.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [-] In Progress — not committed (per user instruction)
- Completed date:
- Verified by: Sole engineering agent
- Remaining risks: The `trim_messages_per_room()` SQL function must be deployed to the production Supabase database (it exists in schema.sql but may not be migrated). The edge function will return a 500 if the RPC function doesn't exist on the server.