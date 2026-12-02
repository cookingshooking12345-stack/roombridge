# ZM4-0028 — Hide message actions by default, show on click with highlight

**Ticket ID:** ZM4-0028  \n**Title:** Hide message actions by default, show on click with highlight  \n**Creation date:** 2026-12-01  \n**Priority:** medium  \n**Type:** ui  \n**Status:** [-] In Progress

## Description and expected outcome

Edit/delete icons should not be visible by default on any message. Clicking a message highlights it with a lighter modern border and reveals the edit/delete icons just below the bubble. Clicking the same message again deselects it. Only the message owner sees actions on their own messages.

## Acceptance criteria

- `.message-actions` (edit/delete icons) hidden by default for all messages
- Clicking a message highlights it (lighter modern border on `.bubble`)
- Clicking a message reveals edit/delete icons just below the bubble (owner messages only)
- Clicking the same message again deselects it (icons hide)
- Clicking a different message switches selection
- TypeScript, lint, vitest, build all pass
- Production deploy verified (HTTP 200)

## Dependencies and affected files

- `app/page.tsx` — add `selectedMessageId` state, click handler on `<article>`, conditional rendering of `.message-actions`
- `app/globals.css` — `.message.selected` highlight border style

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings (unrelated) |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — added `selectedMessageId` state, click-to-select on message articles, conditional `.message-actions` rendering, `.message.selected` CSS highlight border
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (UI interaction only, no data or auth changes)
- [x] Code Review Role — minimal, targeted change to message rendering and CSS
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — icons hidden by default, click highlights message with mint border + lighter shadow, icons show just below bubble for owner messages, click again deselects, clicking different message switches selection.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A (UI interaction only).
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-01
- Verified by: Sole engineering agent
- Remaining risks: None — pure UI interaction change, no data impact. Changes are deployed but NOT committed (per user instruction).
