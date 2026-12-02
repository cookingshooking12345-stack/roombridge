# ZM4-0007 — Unit tests for AdBanner component

**Ticket ID:** ZM4-0007  
**Title:** Unit tests for AdBanner component  
**Creation date:** 2026-11-28  
**Priority:** medium  
**Type:** testing  
**Status:** [ ] Not started

## Description and expected outcome

Write unit tests for the AdBanner component covering visible, dismissed, and no-active-ad states; banner click and close click behavior; malformed URL handling; external-link safety; and keyboard accessibility. Tests must execute successfully.

## Acceptance criteria

- Unit tests written for AdBanner component
- Tests cover banner visible state
- Tests cover banner dismissed state
- Tests cover no-active-ad state (no banner rendered)
- Tests cover banner click opens destination
- Tests cover close click dismisses without opening destination
- Tests cover malformed URL handling
- Tests cover external-link safety (`rel="noopener noreferrer"`)
- All unit tests pass

## Dependencies and affected files

- Depends on: ZM4-0001 (AdBanner component)
- Affected files: `app/components/AdBanner.test.tsx` (new), possibly test configuration

## Implementation notes

- Use existing project test setup (check for Vitest/Jest/React Testing Library configuration)
- If no test framework exists, add one (Vitest recommended for Next.js)
- Mock `window.open` for destination click tests
- Test close button `aria-label` and keyboard handling

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| Unit tests | (test runner command) | Pending |
| Coverage | (coverage command) | Pending |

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
