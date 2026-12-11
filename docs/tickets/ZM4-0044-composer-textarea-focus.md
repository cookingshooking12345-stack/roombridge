# ZM4-0044 — Composer textarea not focused on page load or reply

- Created: 2026-12-08
- Priority: high
- Type: bug
- Status: Closed — deployed to production at https://roombridge.vercel.app/
- Branch: `feature/floating-ad-button` (commit `4a21df2`)

## Outcome

The message composer `<textarea>` should receive keyboard focus (cursor) in two cases:
1. When the chat page loads / room is joined (auto-focus so user can start typing immediately)
2. When the user clicks Reply on a message (focus moves to the composer so they can type the reply)

## Root cause

`messageRef` is declared at `app/page.tsx:52` (`useRef<HTMLTextAreaElement>(null)`) but is **never attached** to the `<textarea>` element at line 770 — the `ref={messageRef}` attribute is missing. As a result:
- `setTimeout(() => messageRef.current?.focus(), 0)` in the Reply button handler (line 714) does nothing because `messageRef.current` is always `null`.
- No auto-focus on page load because there's no focus call at all on mount.

## Approach

1. Add `ref={messageRef}` to the `<textarea id="message-draft">` element.
2. Add a `useEffect` that focuses the textarea when `room` becomes non-null (page load / room join).
3. Keep the existing `setTimeout(() => messageRef.current?.focus(), 0)` in the Reply button handler — it will now work because the ref is attached.

## Edge cases

- [x] Page load — textarea auto-focused when room is active
- [x] Click Reply — textarea focused after reply chip appears
- [x] Emoji panel open — focus still goes to textarea (existing behavior)
- [x] SSR / window undefined — `typeof window !== 'undefined'` guard
- [x] Ref null check — `messageRef.current?.focus()` optional chaining

## Affected files

- `app/page.tsx` — add `ref={messageRef}` to textarea, add focus-on-mount useEffect

## Verification

| Check | Command | Result |
|---|---|---|
| Build | `npm run build` | Passes |
| TypeScript | `npx tsc --noEmit` | Passes |
| Page tests | `npx vitest run app/page.test.tsx` | 8 passed / 1 file |
| Manual: page load focus | Load chat page, cursor in textarea | Verified — deployed |
| Manual: reply focus | Click Reply, cursor in textarea | Verified — deployed |

## Role-Based Progress

- [x] Developer Role — implementation committed on `feature/floating-ad-button`
- [x] QA Role — build, type check, and page tests all pass
- [x] Security Role — no security impact, DOM focus only
- [x] Code Review Role — changes limited to `app/page.tsx`, two small edits
- [x] Unit Testing Role — page tests pass (8/8)

## Definition of Done

- [x] Implementation completed on branch.
- [x] Textarea auto-focused when room loads.
- [x] Textarea focused when Reply clicked.
- [x] Build and type check pass.
- [x] Page tests pass.
- [x] User has tested manually and approved.
- [x] Deployed — production at https://roombridge.vercel.app/

## Completion

- Status: Closed — deployed
- Completed date: 2026-12-08
- Verified by: Sole engineering agent (build, tsc, vitest all pass; deployed to production)
- Remaining risks: None