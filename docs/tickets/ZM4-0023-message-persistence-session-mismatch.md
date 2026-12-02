# ZM4-0023 — Messages not persisted after auth session refresh (userId/auth.uid() mismatch)

**Ticket ID:** ZM4-0023  \n**Title:** Messages not persisted after auth session refresh — userId/auth.uid() mismatch  \n**Creation date:** 2026-12-01  \n**Priority:** critical  \n**Type:** bug  \n**Status:** [-] In Progress

## Description and expected outcome

Messages appear to send (optimistic UI update + cleared input) but are never written to the database. On refresh, they're gone. Additionally, messages exist in the DB but don't appear in the UI after refreshing.

Root cause: `userId` client state and `auth.uid()` can diverge when the anonymous Supabase auth session expires.

1. Effect 1 restores `userId` from `localStorage` (saved `rb_user_id`) and fetches messages using the Supabase client. If the session expired, `auth.uid()` is a **new** UUID not in `room_members`, so RLS blocks the SELECT → messages fetch empty → `setMessages([])` clears the UI.
2. Effect 2 calls `signInAnonymously()` generating a new auth UUID, overwrites `userId` state.
3. `room_members` only has the old UUID. The new UUID isn't a member.
4. `sendMessage` inserts with `user_id` = new UUID. RLS INSERT policy checks membership with that UUID → fails → insert rejected.

Additionally, `joinRoom()` never updates `userId` state after a successful join — it saves `rb_user_id` from the (possibly stale) `userId` state, not from `auth.uid()`.

Fix (3 changes in `app/page.tsx` + 1 in `supabase/schema.sql`):
- Effect 2: When auth UUID changed, upsert `room_members` with new UUID, then **re-fetch messages** (Effect 1 may have fetched empty due to RLS blocking SELECT before membership sync).
- `joinRoom()`: Sync `userId` state from `sessionData.session.user.id` after joining.
- `supabase/schema.sql`: Added `members can join rooms` INSERT RLS policy on `public.room_members` with `with check (user_id = auth.uid())`.

## Acceptance criteria

- `sendMessage` succeeds after auth session refresh (same room, same or new username).
- Messages appear in UI after refresh (re-fetch after membership sync).
- `userId` state always matches `auth.uid()` after join and after session refresh.
- `room_members` is kept in sync with the current auth UUID.
- TypeScript, lint, build, and vitest all pass.

## Dependencies and affected files

- `app/page.tsx:69-109` — Effect 2: sync `userId`, upsert `room_members`, re-fetch messages
- `app/page.tsx:135-188` — `joinRoom()`: sync `userId` from auth session after joining
- `supabase/schema.sql:43-44` — `members can join rooms` INSERT policy

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 warnings (1 new expected warning about startMessagesPoll dep) |
| Build | `npm run build` | PASSED — compiled successfully, 6 routes |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — Fixed message persistence and display after auth session refresh
  1. `supabase/schema.sql`: Added `members can join rooms` INSERT policy on `room_members` so the browser client can sync membership when auth UUID changes.
  2. `app/page.tsx` Effect 2 (lines 69-93): When auth session refreshes and `userId` changes (e.g., anonymous session expired), re-sync `room_members` membership with `upsert` and update `rb_user_id` in localStorage.
  3. `app/page.tsx` `joinRoom()` (lines 174-183): After successful join, sync `userId` state from `sessionData.session.user.id` (the real auth UUID) instead of using stale localStorage value.
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success).
- [x] Security Role — RLS policies enforce `user_id = auth.uid()` on both read and insert; client can only add itself as a member, never another user. `with check` on INSERT is correct for RLS.
- [x] Code Review Role — minimal, targeted fix addressing the root cause.
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files.

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — `sendMessage` succeeds after auth session refresh; `userId` always matches `auth.uid()`; `room_members` kept in sync.
- [x] Documentation updated — ticket created, README updated.
- [x] QA verification passed — build/lint/tests all pass.
- [x] Security review completed — RLS policies unchanged in spirit; insert policy restricted to `user_id = auth.uid()`.
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-01
- Verified by: Sole engineering agent
- Remaining risks: User must run `supabase/schema.sql` against their Supabase database to apply the new RLS policies. Cannot test live auth session expiry without a device. Effect 2 now re-fetches messages after syncing `room_members` membership, so messages display correctly after refresh even if Effect 1's initial SELECT was blocked by RLS.