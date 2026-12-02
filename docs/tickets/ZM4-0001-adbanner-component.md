# ZM4-0001 — AdBanner component implementation

**Ticket ID:** ZM4-0001  
**Title:** AdBanner component implementation  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [ ] Not started

## Description and expected outcome

Implement the `AdBanner` presentational component as specified in `RoomBridge_Dismissible_Ad_Banner_Specification.md` Section 7. The component receives an `ad` config object and `onDismiss`/`onOpen` callbacks, renders the ad creative, exposes an accessible close control, opens a validated destination URL, and reports dismissal. It does not own chat state or modify messages.

## Acceptance criteria

- Component renders ad label, title, optional description, optional image, and close (×) control
- Main banner surface is clickable and opens `destinationUrl` in a new tab with `rel="noopener noreferrer"`
- Close control is a separate action; clicking it does not trigger the banner click handler
- Close control has accessible name (e.g. "Dismiss advertisement")
- Image has meaningful `altText`
- Component does not render when `ad.isActive` is false or no ad is provided
- No empty gap reserved when no ad is shown

## Dependencies and affected files

- Depends on: ZM4-0003 (ad configuration source)
- Affected files: `app/components/AdBanner.tsx` (new)

## Implementation notes

- Follow existing project conventions (TypeScript, lucide-react icons, Tailwind-like CSS classes from globals.css)
- Component is presentational only — no chat state, no message modification
- Destination URL must be validated before rendering clickable link
- Close button must stop event propagation to avoid triggering banner click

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
