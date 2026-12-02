# ZM4-0027 — Message actions too far from bubble — compact vertical spacing

**Ticket ID:** ZM4-0027  \n**Title:** Message actions too far from bubble — compact vertical spacing  \n**Creation date:** 2026-12-01  \n**Priority:** medium  \n**Type:** ui  \n**Status:** [-] In Progress

## Description and expected outcome

The vertical distance between a message bubble and its edit/delete icons is too large, and the gap between messages is too generous, meaning fewer messages fit on screen (especially on mobile).

Expected: tighter vertical spacing — less space between bubble and action icons, and less gap between consecutive messages — so more messages fit in the same viewport.

## Acceptance criteria

- Reduced gap between message bubble and edit/delete icons (`.bubble-wrap` gap).
- Reduced gap between consecutive messages (`.chat-area` gap).
- Slightly reduced gap between avatar and message content (`.message` gap).
- Mobile chat-area padding reduced proportionally.
- TypeScript, lint, build, and vitest all pass.

## Dependencies and affected files

- `app/globals.css` — `.chat-area` gap, `.message` gap, `.bubble-wrap` gap, mobile media query chat-area padding.

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings (unrelated) |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — tightened vertical spacing and reduced icon size in globals.css
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (CSS spacing/size change only)
- [x] Code Review Role — minimal, targeted CSS change
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — bubble-to-icons gap reduced to 0px (icons directly below bubble), icon size reduced from 18px to 14px, message gap reduced 18px→6px, chat-area gap reduced 18px→6px, mobile padding reduced.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A (CSS change only).
- [x] Code Review Role — minimal, focused change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-01
- Verified by: Sole engineering agent
- Remaining risks: None — pure CSS spacing/size change, no behavior impact.
