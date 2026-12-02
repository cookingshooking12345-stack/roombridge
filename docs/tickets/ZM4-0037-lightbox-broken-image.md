# ZM4-0037 — Lightbox shows broken image: raw path passed instead of signed URL

**Ticket ID:** ZM4-0037
**Title:** Lightbox shows broken image: raw path passed instead of signed URL
**Creation date:** 2026-12-02
**Priority:** high
**Type:** bug
**Status:** [-] In Progress

## Description and expected outcome

The full-screen lightbox showed a broken image because `ImageMessage` passed the raw Supabase storage `image_path` (e.g., `"room-id/uuid-filename.jpg"`) to `setLightboxImage`, and `Lightbox` rendered `<img src={imageUrl}>`. A raw storage path is not a valid HTTP URL, so the enlarged image 404'd.

## Root cause

- `ImageMessage` (page.tsx:549) creates a signed URL internally via `createSignedUrl(path, 300)` but called `onClick?.()` with no arguments
- Parent (page.tsx:502) passed `m.image_path` (raw path) to `setLightboxImage`
- `Lightbox` rendered `<img src={imageUrl}>` with the raw path

## Fix

- `ImageMessage` now calls `onClick?.(url)` passing the signed URL
- Type signature updated: `onClick?: (url: string) => void`
- Parent passes `onClick={url => setLightboxImage(url)}` instead of `onClick={() => setLightboxImage(m.image_path)}`

## Affected files

- `app/page.tsx` — `ImageMessage` component + ImageMessage JSX usage

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | PASSED — 0 errors |
| Lint | `npm run lint` | PASSED — 0 errors, 3 pre-existing warnings |
| Build | `npm run build` | PASSED — compiled successfully |
| Unit tests | `npx vitest run` | PASSED — 17 passed / 3 files |
| Deploy | `https://roombridge.vercel.app/` | PASSED — HTTP 200 |

## Role-Based Progress

- [x] Developer Role — fixed onClick to pass signed URL instead of raw path
- [x] QA Role — `npx tsc --noEmit` (0 errors), `npm run lint` (0 errors), `npx vitest run` (17 passed), `npm run build` (success), production URL HTTP 200
- [x] Security Role — N/A (UI only)
- [x] Code Review Role — minimal, focused fix
- [x] Unit Testing Role — `npx vitest run`: 17 passed / 3 files

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied — lightbox shows enlarged image with valid signed URL.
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
- Remaining risks: None — pure UI fix.