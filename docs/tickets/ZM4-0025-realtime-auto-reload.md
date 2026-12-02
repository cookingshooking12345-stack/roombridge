# ZM4-0025 — Realtime connection failed — auto-refresh on CHANNEL_ERROR

**Ticket ID:** ZM4-0025  \n**Title:** Realtime connection failed — auto-refresh on CHANNEL_ERROR  \n**Creation date:** 2026-12-01  \n**Priority:** high  \n**Type:** bug  \n**Status:** [-] In Progress

## Description and expected outcome

When the user leaves the browser tab and returns, the Supabase realtime channel may have dropped, showing "Realtime connection failed. Refresh to retry." The app currently only sets an error message and does nothing to recover. The user must manually refresh.

Expected: the app automatically reloads the page when `CHANNEL_ERROR` occurs, re-establishing a fresh realtime connection.

## Acceptance criteria

- On `CHANNEL_ERROR`, the page automatically reloads instead of showing a permanent error.
- A guard prevents infinite reload loops if the connection remains down.
- After a successful reconnect (`SUBSCRIBED`), the guard resets so future drops can also auto-recover.
- TypeScript, lint, build, and vitest all pass.

## Dependencies and affected files

- `app/page.tsx:215-218` — `channel.subscribe` callback: add auto-reload on `CHANNEL_ERROR` with sessionStorage guard.

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings (unrelated) |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — added auto-reload on channel CHANNEL_ERROR with sessionStorage guard to prevent infinite loops
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (UX/recovery change only)
- [x] Code Review Role — minimal, targeted fix: sessionStorage guard prevents infinite reload loop, flag clears on SUBSCRIBED
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — page auto-reloads on CHANNEL_ERROR; sessionStorage guard prevents infinite loop; flag clears on SUBSCRIBED for future drops.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A (UX/recovery change only).
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-01
- Verified by: Sole engineering agent
- Remaining risks: If connection is genuinely down, user sees error until manual refresh (guard prevents infinite loop).