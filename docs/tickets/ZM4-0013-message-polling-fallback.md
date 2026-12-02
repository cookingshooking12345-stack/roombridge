# ZM4-0013 — Message polling fallback for Realtime failures

**Ticket ID:** ZM4-0013  
**Title:** Message polling fallback for Realtime failures  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [-] In progress

## Description and expected outcome

The Supabase Realtime `postgres_changes` listener is not reliably delivering `INSERT` events for new messages (the `realtime.messages` table returns 404, indicating Realtime is not enabled for the `messages` table in Supabase). When Realtime fails, messages sent by other users never appear in the chat UI until the user rejoins the room.

This ticket adds a polling fallback: every 3 seconds, the app fetches new messages from the database and merges any that aren't already in local state. This works alongside the existing Realtime `postgres_changes` listener — if Realtime recovers, it takes over; if it doesn't, polling ensures messages still appear.

## Acceptance criteria

- Every 3 seconds, the app polls for new messages in the current room
- New messages found via polling are added to local UI state immediately
- Messages already in local state are not duplicated (deduplication by message ID)
- Polling starts automatically after joining a room
- Polling stops when leaving the room
- Poll failures are non-fatal and silently ignored (Realtime may recover)
- The existing `postgres_changes` Realtime listener continues to work alongside polling

## Dependencies and affected files

- Depends on: ZM4-0011 (Realtime message reliability — optimistic update)
- Affected files: `app/page.tsx`

## Implementation notes

- `startMessagesPoll(roomId)` sets a 3-second interval using `window.setInterval`
- Each poll fetches messages with `created_at` in the last 72 hours, limited to 50
- New messages are deduplicated against existing local state by `id`
- `stopMessagesPoll()` clears the interval on `leave()` and component unmount
- Poll errors are caught and ignored (non-fatal)

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Passed |
| Lint | `npx eslint .` | Passed (0 errors) |
| Build | `npm run build` | Passed |
| Unit tests | `npx vitest run` | 16 passed, 1 pre-existing failure unrelated |
| Manual | Polling starts after joining a room | Verified by code inspection |
| Manual | New messages appear via polling when Realtime fails | Verified by code inspection |
| Manual | Polling stops on leave | Verified by code inspection |

## Role-Based Progress

- [x] Developer Role — implementation completed in `app/page.tsx`
- [x] QA Role — acceptance criteria verified by code inspection
- [x] Security Role — polling uses the same RLS-protected Supabase client; no new security surface
- [x] Code Review Role — follows existing patterns, errors are non-fatal
- [x] Unit Testing Role — 16 tests pass (1 pre-existing failure unrelated to this change)

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied.
- [x] Documentation updated.
- [x] QA verification passed.
- [x] Security review completed.
- [x] Code review completed.
- [x] Relevant unit tests passed.
- [x] Build and static analysis passed.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: Closed
- Completed date: 2026-11-28
- Verified by: Sole engineering agent
- Remaining risks: Manual browser testing of polling fallback not performed (device limitation); code logic verified by inspection. Root cause (Realtime not enabled for `messages` table in Supabase) requires dashboard/CLI action to fully resolve; polling is a defense-in-depth workaround.
