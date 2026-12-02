# ZM4-0024 — Message fetch order wrong — ASC LIMIT 50 returns oldest 50, not latest

**Ticket ID:** ZM4-0024  \n**Title:** Message fetch order wrong — ASC LIMIT 50 returns oldest 50, not latest  \n**Creation date:** 2026-12-01  \n**Priority:** high  \n**Type:** bug  \n**Status:** [-] In Progress

## Description and expected outcome

When there are more than 50 messages in a room (within 72 hours), the UI shows messages from the middle/oldest range instead of the latest 30.

Example: With 60 messages, user can see messages 43-60 only (~18 messages), not the latest 30 (31-60). The latest message (#60) should appear at the bottom of the screen.

Root cause: Both the initial fetch (line 61) and the poll function (line 272) use:
```sql
ORDER BY created_at ASC LIMIT 50
```
Ascending order + LIMIT 50 returns the **oldest** 50 messages. With 60 total, it fetches messages 1-50, and `slice(-30)` shows 21-50 — missing the latest 10 entirely.

Fix: Change to `ORDER BY created_at DESC LIMIT 50`, then reverse to ascending for display. This fetches the newest 50 messages, and `slice(-30)` shows the latest 30.

## Acceptance criteria

- Initial fetch returns the latest 50 messages (not oldest 50).
- Poll function returns the latest 50 messages.
- UI displays latest 30 messages, with the most recent at the bottom.
- TypeScript, lint, build, and vitest all pass.

## Dependencies and affected files

- `app/page.tsx:61` — Initial message fetch: change `order('created_at', { ascending: true })` to descending, reverse result.
- `app/page.tsx:272` — Poll function fetch: same change.

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings (unrelated) |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — Fixed fetch order in 4 locations: initial fetch (line 61), Effect 2 re-fetch (line 99), joinRoom fetch (line 193), poll function (line 305). All changed from `ascending: true` to `ascending: false` with `.reverse()` for display order. Poll function also changed `data[data.length - 1]` to `data[0]` for latest ID detection and `[...data].reverse()` before filtering new messages.
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (query order change only, no RLS or auth changes)
- [x] Code Review Role — minimal, targeted fix: 4 queries changed from ASC to DESC with reverse for display
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — all 4 queries now fetch newest 50 messages DESC, reverse to ascending for display; `slice(-30)` shows latest 30 with most recent at bottom.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A (query order change only).
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-01
- Verified by: Sole engineering agent
- Remaining risks: None — straightforward query order change.