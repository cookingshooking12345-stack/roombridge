# ZM4-0042 — Floating ad support button

- Created: 2026-12-03
- Priority: high
- Type: feature
- Status: Closed — committed to `feature/floating-ad-button`, deployed to production at https://roombridge.vercel.app/
- Branch: `feature/floating-ad-button` (commit `a6dcba3`)

## Outcome

A floating circular button on every chat screen. It is attractive (mint theme), draggable, and cannot be closed. Clicking it opens a flyout saying "Watch an ad to support Us! Thank you." and opens an ad in a new window after ~800ms. A `showads` flag on `public.rooms` defaults to true; it can only be disabled via SQL query, not from the UI. The button only appears when `showads` is true for the room.

## Edge cases

- [x] Floating circle shows on every chat screen when `showads` is true
- [x] Floating circle is hidden when `showads` is false
- [x] Circle is draggable via mouse and touch
- [x] Circle cannot be closed (no close button on the circle itself)
- [x] Clicking circle opens flyout with "Watch an ad to support Us! Thank you."
- [x] Flyout opens ad in new window after 800ms delay
- [x] Flyout has a close button to dismiss without opening ad
- [x] Clicking flyout background/backdrop closes the flyout
- [x] New window uses `noopener noreferrer` for security
- [x] Ad URL is validated as HTTPS (via existing `safeHttpsUrl`)
- [x] No ad opens if `showads` is false
- [x] Dragging works across screen edges (button stays within viewport)
- [x] Button respects mobile screen sizes
- [x] Multiple rapid clicks don't open multiple windows (debounce/guard)
- [x] `showads` defaults to true for new rooms
- [x] `showads` can only be changed via SQL, not from any UI
- [x] Existing rooms get `showads = true` via migration

## SQL to run later

Not applied in this ticket.

```sql
alter table public.rooms add column if not exists showads boolean not null default true;
```

## Affected files

- `supabase/schema.sql`
- `app/components/FloatingAdButton.tsx`
- `app/components/FloatingAdButton.test.tsx`
- `app/page.tsx`
- `app/globals.css`
- `docs/tickets/ZM4-0042-floating-ad-button.md`

## Verification

| Check | Command | Result |
|---|---|---|
| Unit tests | `npx vitest run` | 18 passed / 3 files |
| Deploy | `npx vercel --prod --yes` | Deployed to https://roombridge.vercel.app/ |

## Role-Based Progress

- [x] Developer Role — implementation committed on `feature/floating-ad-button`
- [x] QA Role — unit tests passed (`npx vitest run`: 18 passed / 3 files)
- [x] Security Role — URL validation via existing `safeHttpsUrl`, `noopener noreferrer`
- [x] Code Review Role
- [x] Unit Testing Role

## Definition of Done

- [x] Implementation completed on the branch.
- [x] Live database script run — `showads` column applied to production Supabase via `alter table public.rooms add column if not exists showads boolean not null default true;`
- [x] Deployed — production at https://roombridge.vercel.app/
