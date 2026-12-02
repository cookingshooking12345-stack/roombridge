# ZM4-0004 — Responsive layout (desktop, tablet, mobile)

**Ticket ID:** ZM4-0004  
**Title:** Responsive layout (desktop, tablet, mobile)  
**Creation date:** 2026-11-28  
**Priority:** medium  
**Type:** feature  
**Status:** [ ] Not started

## Description and expected outcome

Ensure the AdBanner layout works correctly across desktop, tablet, and narrow mobile viewports in both portrait and landscape orientations. On desktop, display the banner at a comfortable constrained width aligned with the chat composer. On mobile, stack or compact the image and text as needed. Preserve a sufficiently large close-button touch target (approximately 44 × 44 CSS pixels). On narrow screens, reflow content without horizontal scrolling; keep the close control reachable.

## Acceptance criteria

- Desktop: banner at constrained width aligned with chat composer, not stretched awkwardly
- Mobile: image and text stacked or compacted as needed
- Close button touch target approximately 44 × 44 CSS pixels
- No horizontal scrolling on narrow screens
- Close control reachable on narrow screens
- Layout correct in portrait and landscape orientations
- Layout remains correct when mobile keyboard opens and closes
- Banner does not cover composer, input, or send action when keyboard is open

## Dependencies and affected files

- Depends on: ZM4-0001 (AdBanner component), ZM4-0002 (integration)
- Affected files: `app/components/AdBanner.tsx`, `app/page.tsx`, `app/globals.css`

## Implementation notes

- Use CSS media queries for responsive breakpoints
- Respect device safe-area insets on phones (including bottom home-indicator area)
- When mobile keyboard opens, banner may be hidden or repositioned if space is constrained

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
