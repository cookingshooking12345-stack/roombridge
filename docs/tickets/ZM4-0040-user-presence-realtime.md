# ZM4-0040 — User online/offline presence via Supabase Realtime

**Ticket ID:** ZM4-0040
**Title:** User online/offline presence via Supabase Realtime
**Creation date:** 2026-12-02
**Priority:** high
**Type:** feature
**Status:** [x] Closed

## Description and expected outcome

Replace the static `last_active_at` tooltip with real-time presence tracking using Supabase Realtime Presence. When a user clicks another user's avatar, show "Online now" if they're currently connected to the room, otherwise fall back to the last-activity timestamp.

## Acceptance criteria

- `channel.track()` called on room join with `{ user_id, username, online_at }`
- Presence state tracked in React state via `channel.on('presence', { event: 'sync' })`
- Avatar tooltip shows "Online now" when user is in presence state
- Avatar tooltip falls back to `last_active_at` relative time when user is offline
- Clicking own avatar shows no tooltip
- Presence auto-removes on disconnect (Supabase handles this)
- TypeScript, lint, vitest, build all pass
- Production deploy verified (HTTP 200)

## Edge cases

| Edge case | Handling |
|-----------|----------|
| User joins room | `track()` called, presence added |
| User closes tab/browser | Presence auto-removed by Supabase after heartbeat timeout |
| User switches tabs | Presence remains (tab still connected) |
| Multiple devices same user | Presence keyed by `user_id`, last track wins |
| User not in presence state | Fall back to `last_active_at` relative time |
| Rapid presence updates | Debounce or batch state updates |
| Channel reconnect | Presence re-synced via `sync` event |

## Dependencies and affected files

- `app/page.tsx` — add presence tracking, presence state, tooltip shows online/offline
- `app/globals.css` — added `.tooltip span:last-child.online` style
- `docs/tickets/ZM4-0040-user-presence-realtime.md` — this ticket
- `docs/tickets/README.md` — ticket index update
- `docs/CHECKLIST.md` — ticket tracker update

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 4 pre-existing warnings |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — added `channel.track()` on join, presence `sync` listener, avatar tooltip shows "Online now" for connected users, falls back to `last_active_at` when offline, client-side fallback from local messages
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (no new auth surface; presence reads are read-only for tooltip)
- [x] Code Review Role — minimal, focused change
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — tooltip shows "Online now" for connected users, falls back to last-activity when offline.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [ ] Security review completed — no new security surface.
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-02
- Verified by: Sole engineering agent
- Remaining risks: Presence state resets on page refresh (expected — Supabase Presence is session-based). Requires `pg_cron` + `pg_net` extensions already enabled and rapid-handler auth disabled (done in ZM4-0038).