# ZM4-0002 — AdBanner integration into chat page

**Ticket ID:** ZM4-0002  
**Title:** AdBanner integration into chat page  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [ ] Not started

## Description and expected outcome

Integrate the `AdBanner` component into the chat screen in `app/page.tsx`, positioned immediately above the message composer. The banner must appear at the bottom of the chat content area, directly above the composer/input row, without covering messages, the composer, the send button, or the mobile keyboard. When dismissed, its layout space must be reclaimed so the chat area can use the available height.

## Acceptance criteria

- Banner renders at bottom of chat screen, immediately above message composer
- Composer, text entry, emoji/photo controls, and send action remain usable while banner visible
- Banner dismissal does not clear drafts, interrupt realtime messages, or modify chat history
- Chat message list does not become obscured by banner or composer
- When banner dismissed, layout space reclaimed (no empty gap)
- When no active ad, no banner or empty gap shown

## Dependencies and affected files

- Depends on: ZM4-0001 (AdBanner component)
- Affected files: `app/page.tsx` (modify)

## Implementation notes

- Insert AdBanner between the message list and the composer in the chat UI
- Use layout-aware sticky/fixed bottom region; reserve equivalent space in scrollable message area if fixed positioning is used
- Respect device safe-area insets on phones
- On narrow screens, reflow content without horizontal scrolling; keep close control reachable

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
