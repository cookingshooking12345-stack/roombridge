# GT-0016 — Image lightbox / full-size view

**Ticket ID:** GT-0016  
**Title:** Image lightbox / full-size view  
**Creation date:** 2026-11-28  
**Priority:** medium  
**Type:** feature  
**Status:** [-] Not started

## Description and expected outcome

Users can upload images in chat, but images are displayed small within the message bubble. There's no way to view an image at full size or download it. This is a core chat UX gap.

This ticket adds:
- Clicking an image opens it in a lightbox/modal at full size
- Lightbox shows the image at max available resolution with a download button
- Lightbox closes on backdrop click or Escape key
- Image is displayed with natural dimensions, constrained to viewport

## Acceptance criteria

- Clicking an uploaded image in chat opens a lightbox at full size
- Lightbox includes a download button for the original image
- Lightbox closes when clicking the backdrop or pressing Escape
- Lightbox image is constrained to viewport size (not overflowing)
- Image alt text is preserved in the lightbox
- Lightbox is accessible (keyboard navigable, aria-label)

## Dependencies and affected files

- Depends on: ZM4-0002 (AdBanner integration — chat page exists, ImageMessage component)
- Affected files: `app/page.tsx` (ImageMessage component, lightbox state), `app/globals.css` (lightbox styling)

## Implementation notes

- Add `isLightboxOpen` state and `selectedImageUrl` state to Home component
- ImageMessage `onClick` handler opens lightbox with the image URL
- Lightbox component: backdrop + image + download button + close button
- CSS: fixed positioning, backdrop blur, image max-width/height 90vh/90vw
- Escape key listener closes lightbox
- Backdrop click closes lightbox (but image click does not propagate)

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Pending |
| Lint | `npx eslint .` | Pending |
| Build | `npm run build` | Pending |
| Unit tests | ImageMessage lightbox tests | Pending |
| Manual | Click image, confirm lightbox opens at full size | Pending |
| Manual | Click download, confirm image downloads | Pending |
| Manual | Press Escape, confirm lightbox closes | Pending |
| Manual | Click backdrop, confirm lightbox closes | Pending |

## Role-Based Progress

- [ ] Developer Role
- [ ] QA Role
- [ ] Security Role
- [ ] Code Review Role
- [ ] Unit Testing Role

## Definition of Done

- [ ] Implementation completed.
- [ ] Acceptance criteria satisfied.
- [ ] Documentation updated.
- [ ] QA verification passed.
- [ ] Security review completed.
- [ ] Code review completed.
- [ ] Relevant unit tests passed.
- [ ] Build and static analysis passed.
- [ ] No unresolved critical implementation issues.
- [ ] Verification evidence recorded.

## Completion

- Status:
- Completed date:
- Verified by: Sole engineering agent
- Remaining risks: Download uses signed URL which expires after 5 minutes; lightbox doesn't support image zoom/pan.