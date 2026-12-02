# ZM4-0008 — Acceptance criteria verification (all Section 8 criteria)

**Ticket ID:** ZM4-0008  
**Title:** Acceptance criteria verification (all Section 8 criteria)  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** testing  
**Status:** [ ] Not started

## Description and expected outcome

Verify every acceptance criterion from `RoomBridge_Dismissible_Ad_Banner_Specification.md` Section 8. This is the final QA gate before the feature is considered complete. All 11 acceptance criteria must be demonstrated as passing.

## Acceptance criteria (from specification Section 8)

| # | Criterion | Verified |
|---|---|---|
| 1 | Banner appears at bottom of chat screen, immediately above message composer | [ ] |
| 2 | Composer, text entry, emoji/photo controls, send action remain usable while banner visible | [ ] |
| 3 | Clicking banner main area opens configured destination | [ ] |
| 4 | Clicking close control dismisses banner and does not open destination | [ ] |
| 5 | Banner dismissal does not clear drafts, interrupt realtime messages, or modify chat history | [ ] |
| 6 | Chat message list does not become obscured by banner or composer | [ ] |
| 7 | Layout works on desktop, tablet, narrow mobile viewports | [ ] |
| 8 | Layout remains correct when mobile keyboard opens and closes | [ ] |
| 9 | Keyboard navigation, focus visibility, accessible names, contrast verified | [ ] |
| 10 | No banner or empty gap shown when no active ad | [ ] |
| 11 | Ad content cannot execute arbitrary scripts or access private chat data | [ ] |

## Dependencies and affected files

- Depends on: ZM4-0001 through ZM4-0007
- Affected files: `app/components/AdBanner.tsx`, `app/page.tsx`, `app/lib/ads.ts` or similar, test files

## Implementation notes

- QA role independently verifies each criterion
- Evidence recorded for each criterion (test results, screenshots, manual verification notes)
- Any failed criterion returns to Coder stage for fix

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| Unit tests | (test runner command) | Pending |
| Build | `npm run build` | Pending |
| Lint | `npm run lint` | Pending |
| TypeScript | `npx tsc --noEmit` | Pending |
| Acceptance criteria | Manual verification checklist above | Pending |

## Role-Based Progress

- [ ] Developer Role
- [ ] QA Role
- [ ] Security Role
- [ ] Code Review Role
- [ ] Unit Testing Role

## Definition of Done

- [ ] Implementation completed.
- [ ] All 11 acceptance criteria satisfied and verified.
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
