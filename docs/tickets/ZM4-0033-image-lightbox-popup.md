# ZM4-0033 — Full-screen image lightbox popup

**Ticket ID:** ZM4-0033
**Title:** Sent images should be viewable in full screen popup with close button, mobile responsive
**Creation date:** 2026-12-02
**Priority:** high
**Type:** feature
**Status:** [x] Closed

## Description and expected outcome

Previously clicking a sent image opened it in a new browser tab via `<a target="_blank">`. Additionally, the Lightbox component existed but was only rendered in the landing page return (when `!room`), so it never showed in the chat screen. Fixed to:

1. Clicking an image opens a full-screen lightbox overlay popup with the image
2. Close button (✕) visible and accessible
3. Clicking the backdrop also closes it
4. Fully mobile responsive (image scales to fit screen, close button reachable on small screens)
5. ImageMessage no longer navigates to a new tab — just opens the lightbox

## Acceptance criteria

- `ImageMessage` renders `` with onClick to open lightbox (no `<a target="_blank">`)
- Clicking image opens full-screen lightbox overlay with image at max size
- Close button (✕) visible and accessible with aria-label
- Clicking backdrop closes lightbox
- Mobile responsive: image fits within screen (`max-height:80vh`), close button 44x44px touch target
- Lightbox rendered in chat screen JSX (was only in landing page return before)
- TypeScript, lint, vitest, build all pass
- Production deploy verified (HTTP 200)

## Dependencies and affected files

- `app/page.tsx` — fixed `ImageMessage` (removed `<a target="_blank">`); moved lightbox JSX from landing page return to chat screen return; improved `Lightbox` component with ✕ close button
- `app/globals.css` — added `.lightbox-backdrop`, `.lightbox-content`, `.lightbox-img`, `.lightbox-close` styles

## Changes

### `ImageMessage` (page.tsx:529-541)
Before: `<a href={url} target="_blank" rel="noopener noreferrer" onClick={...}><img .../></a>` — opens new tab
After: `<img className="chat-image" src={url} alt="Shared photo" onClick={...} />` — opens lightbox only

### `Lightbox` (page.tsx:542-553)
- Changed close button from `LogOut` icon to ✕ character with `aria-label="Close image"`
- Added `className="lightbox-img"` to the image

### Lightbox JSX location
- Removed from landing page return (line ~436)
- Added to chat screen return before `</main>` (line ~525)

### CSS (globals.css)
- `.lightbox-backdrop`: fixed full-screen, rgba(0,0,0,0.9) backdrop, backdrop-filter blur
- `.lightbox-content`: centered, max-width/max-height 100%
- `.lightbox-img`: max-width 100%, max-height 80vh, auto dimensions
- `.lightbox-close`: 44x44px touch target, absolute positioned top-right, hover/focus states

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — fixed ImageMessage, improved Lightbox, added CSS
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (UI only)
- [x] Code Review Role — minimal UI change
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — full-screen lightbox with close button, mobile responsive.
- [x] Documentation updated — ticket created, README and CHECKLIST updated.
- [x] QA verification passed — build/lint/tests all pass; production deployed.
- [x] Security review completed — N/A.
- [x] Code Review Role — minimal UI change.
- [x] Relevant unit tests passed — `npx vitest run`: 17 passed.
- [x] Build and static analysis passed — `npm run build` succeeded.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: [x] Closed — deployed to production at https://roombridge.vercel.app/ (HTTP 200)
- Completed date: 2026-12-02
- Verified by: Sole engineering agent
- Remaining risks: None — pure UI change. Changes deployed but NOT committed (per user instruction).