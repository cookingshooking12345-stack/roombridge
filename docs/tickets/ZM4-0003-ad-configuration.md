# ZM4-0003 — Ad configuration/data-driven content source

**Ticket ID:** ZM4-0003  
**Title:** Ad configuration/data-driven content source  
**Creation date:** 2026-11-28  
**Priority:** medium  
**Type:** feature  
**Status:** [ ] Not started

## Description and expected outcome

Provide a data-driven ad configuration source for the AdBanner component. The banner should not be hard-coded into the chat component. Support the fields: id, label, title, description?, imageUrl?, altText?, destinationUrl, isActive. If no active advertisement is configured, render no banner and leave no empty reserved gap. A static/configured promotional banner can be implemented without integrating an ad network.

## Acceptance criteria

- Ad configuration exposed as a data object with all required fields
- Component receives ad config as a prop, not hard-coded
- When `isActive` is false or no ad configured, no banner renders
- No empty gap reserved when no ad is shown
- Destination URL is validated before use
- Configuration can be swapped (e.g. static config → admin panel → ad service) without component changes

## Dependencies and affected files

- Depends on: ZM4-0001 (AdBanner component)
- Affected files: `app/components/AdBanner.tsx`, possibly `app/lib/ads.ts` or similar (new)

## Implementation notes

- Keep ad selection/configuration outside the presentational component
- Start with a static/configurable source; designed for future connection to admin panel or ad service
- Validate `destinationUrl` is a well-formed, trusted URL before rendering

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
