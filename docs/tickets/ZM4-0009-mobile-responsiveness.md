# ZM4-0009 — Mobile responsiveness of the chat UI

**Ticket ID:** ZM4-0009  
**Title:** Mobile responsiveness of the chat UI  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [ ] Not started

## Description and expected outcome

Make the existing RoomBridge join screen and chat screen usable on phones and narrow tablets, including portrait, landscape, and the on-screen keyboard. This ticket covers the chat shell, header, message list, composer, and join card. It does not replace ZM4-0004, which is limited to the dismissible ad banner.

Evidence from `app/globals.css`: the only breakpoint is `@media(max-width:600px)`. It tightens padding, header height, message width, and hint font size. There is no safe-area padding, no landscape rule, no keyboard handling, and composer/header controls stay at about 35px.

## Acceptance criteria

- Join card and chat shell fit a 320px-wide viewport with no horizontal scroll.
- Header, leave control, emoji, photo, and send controls stay reachable; touch targets are at least 44×44 CSS pixels on coarse pointers.
- Message list scrolls inside the shell; the composer stays visible and is not covered by the banner or the mobile keyboard.
- Layout respects `safe-area-inset-*` on the bottom and sides.
- Portrait and landscape both keep the latest message and the composer usable.
- Text does not shrink below a readable size to force a fit (do not rely on an 8px hint).
- Desktop layout above 600px is unchanged except where a shared safe-area or target-size rule also applies.

## Dependencies and affected files

- Related: ZM4-0002, ZM4-0004 (ad banner must not undo this layout).
- Affected files: `app/page.tsx`, `app/layout.tsx`, `app/globals.css`.

## Implementation notes

- Prefer in-flow layout (`100dvh` flex column, `chat-area` scrolls) over a fixed overlay.
- Use `env(safe-area-inset-*)` on the bottom bar. Set `viewport-fit=cover` only if those insets are actually applied.
- Size touch targets with `min-inline-size` / `min-block-size` and `@media (pointer: coarse)`, not a hard `width` that clips labels.
- Hide or compact secondary chrome when `visualViewport` height is tight, rather than covering the input.

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Pending |
| Lint | `npm run lint` | Pending |
| Build | `npm run build` | Pending |
| Narrow layout | Manual check at 320px, 390px, landscape | Pending |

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
- [ ] Relevant unit tests passed, or recorded as not applicable with the reason.
- [ ] Build and static analysis passed.
- [ ] No unresolved critical implementation issues.
- [ ] Verification evidence recorded.

## Completion

- Status: Created
- Completed date:
- Verified by: Sole engineering agent
- Remaining risks: Keyboard behavior cannot be fully proven without a device or browser visual-viewport check.
