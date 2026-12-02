# ZM4-0036 — Image upload: no visual feedback when file selected

**Ticket ID:** ZM4-0036
**Title:** Image upload: no visual feedback when file selected
**Creation date:** 2026-12-02
**Priority:** high
**Type:** bug
**Status:** [-] In Progress

## Description and expected outcome

The file input is `hidden` (styled with CSS `hidden`), so when a user selects an image, nothing visually changes — no filename appears, no indicator shows a file is attached. The user may think "nothing happens" because there's no feedback confirming the selection. They also have no way to deselect a wrongly-chosen file.

## Acceptance criteria

- Selected filename shown in a chip below the attach button
- Chip shows "📎 <filename>" with a ✕ remove button
- Remove button clears the file input, `selectedFile`, and `selectedFileName`
- Send button disabled until text entered OR file selected (already existed)
- TypeScript, lint, vitest, build all pass
- Production deploy verified (HTTP 200)

## Dependencies and affected files

- `app/page.tsx` — added `selectedFileName` state; file input `onChange` captures filename; sendMessage clears filename on success; rendered `.selected-file-chip` below composer
- `app/globals.css` — added `.selected-file-chip` styles

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — added selectedFileName state, chip UI, remove button
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (UI only)
- [x] Code Review Role — minimal UI feedback addition
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — filename chip shown, remove button clears selection.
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
- Remaining risks: None — pure UI feedback improvement.