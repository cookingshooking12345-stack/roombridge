# ZM4-0026 — Incoming message notification sound plays twice

**Ticket ID:** ZM4-0026  \n**Title:** Incoming message notification sound plays twice — "Tukkkk Tukkkk"  \n**Creation date:** 2026-12-01  \n**Priority:** low  \n**Type:** feature  \n**Status:** [-] In Progress

## Description and expected outcome

When a remote (incoming) message arrives, the notification sound should play twice in quick succession (like "Tukkkk Tukkkk") instead of once, making it more noticeable.

Performance: negligible. The MP3 is already preloaded; playing twice causes no new network requests, no DOM changes, and only a short `setTimeout`.

## Acceptance criteria

- `playRemoteMessageSound()` plays the audio twice with a short gap (~180ms) between plays.
- Sound still only plays for remote messages (not own messages).
- TypeScript, lint, build, and vitest all pass.

## Dependencies and affected files

- `app/page.tsx:144-153` — `playRemoteMessageSound()`: play twice with `setTimeout`.

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings (unrelated) |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — modified `playRemoteMessageSound()` to play twice with ~180ms gap
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (audio change only)
- [x] Code Review Role — minimal, targeted change
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — sound plays twice for remote messages only; ~180ms gap between plays.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A (audio change only).
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-01
- Verified by: Sole engineering agent
- Remaining risks: None — audio-only change, no performance impact.
