# ZM4-0005 — Accessibility (keyboard, focus, screen reader, contrast)

**Ticket ID:** ZM4-0005  
**Title:** Accessibility (keyboard, focus, screen reader, contrast)  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [ ] Not started

## Description and expected outcome

Ensure the AdBanner component meets accessibility requirements: keyboard navigation, visible focus indicators, accessible names, sufficient color contrast, semantic button/link elements, and screen-reader support. The banner destination and close control must be reachable by Tab and operable with Enter/Space as appropriate.

## Acceptance criteria

- Banner destination and close control reachable by Tab
- Close control operable with Enter/Space
- Close button has accessible name (e.g. "Dismiss advertisement")
- Informative images have meaningful `altText`
- Visible focus indicators on interactive elements
- Sufficient color contrast for text and controls
- Semantic button/link elements used
- Ad disclosure text (e.g. "Ad" or "Sponsored") announced by screen reader
- Screen reader announces ad disclosure and close control

## Dependencies and affected files

- Depends on: ZM4-0001 (AdBanner component)
- Affected files: `app/components/AdBanner.tsx`, `app/globals.css`

## Implementation notes

- Use semantic `<button>` for close control, `<a>` for destination link
- `aria-label` on close button
- `alt` attribute on images with meaningful descriptions
- Visible focus styles (not removed via CSS)
- Color contrast meets WCAG AA minimum (4.5:1 for normal text, 3:1 for large text)

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript check | `npx tsc --noEmit` | Pending |
| Lint | `npm run lint` | Pending |
| Build | `npm run build` | Pending |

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
- Remaining risks:
