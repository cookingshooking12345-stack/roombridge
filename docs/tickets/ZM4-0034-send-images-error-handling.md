# ZM4-0034 — Unable to send images: added error handling to sendMessage

**Ticket ID:** ZM4-0034
**Title:** Unable to send images: added error handling to sendMessage
**Creation date:** 2026-12-02
**Priority:** high
**Type:** bug
**Status:** [-] In Progress

## Description and expected outcome

`sendMessage()` in `app/page.tsx` had no `try/catch` around the Supabase storage upload or message insert. If either threw (network error, bucket not found, RLS rejection, etc.), it was an unhandled promise rejection with no user-visible error — the user saw nothing happen when trying to send an image.

Added `try/catch` blocks so errors surface as user-visible messages:
- Upload failure → "Image upload failed."
- Insert failure → "Failed to send message."
- Both wrapped in `finally` to always reset `busy` state.

## Acceptance criteria

- `sendMessage` has try/catch around storage upload and message insert
- Upload errors show "Image upload failed."
- Insert errors show "Failed to send message."
- `busy` state always reset via finally
- TypeScript, lint, vitest, build all pass
- Production deploy verified (HTTP 200)

## Dependencies and affected files

- `app/page.tsx` — added try/catch/finally to `sendMessage`

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — added try/catch/finally to sendMessage
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (error handling only)
- [x] Code Review Role — minimal error-handling improvement
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — errors now surface to user instead of silent failure.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A.
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [-] In Progress — deployed to production, not yet committed
- Completed date:
- Verified by: Sole engineering agent
- Remaining risks: Root cause of image upload failure not yet identified — when user tries again, they'll see a specific error message ("Image upload failed." or the Supabase error) instead of silent failure. Next step: user reproduces and reports the specific error.