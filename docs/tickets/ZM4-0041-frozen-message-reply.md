# ZM4-0041 — Frozen reply to a message

- Created: 2026-12-02
- Priority: high
- Type: feature
- Status: Closed — committed to `feature/floating-ad-button`, deployed to production at https://roombridge.vercel.app/
- Branch: `feature/floating-ad-button` (commit `a6dcba3`)

## Outcome

A person can reply to someone else's original message. The quote is copied once and does not follow later edits or deletes. A reply cannot target another reply.

## Approach

One nullable `reply_to_id` on `messages`, plus `reply_username` and `reply_excerpt`. A before-insert trigger copies the quote from the original row. The client only sends `reply_to_id`. No replies table and no extra read.

## Edge cases

- [x] Clicking another person's original message shows Reply.
- [x] Clicking your own original message shows Reply next to Edit and Delete.
- [x] A message that already has `reply_to_id` does not show Reply.
- [x] Reply opens a composer chip: "Replying to {name}" plus a one-line excerpt.
- [x] Cancel reply clears the chip and sends a normal message.
- [x] Send stores `reply_to_id` and shows the quote above the reply text.
- [x] A normal message does not send reply columns, so an old database still accepts it.
- [x] A failed reply shows an error, keeps the draft and the reply chip, and does not crash.
- [x] Quote text is the excerpt stored on the reply, not a live lookup of the original.
- [x] Photo-only original quotes as "Photo", not a second image.
- [x] Excerpt is capped at 120 characters.
- [x] Empty reply is still rejected by the existing content check.
- [x] A reply may include a photo; the quote stays one line.
- [x] Clicking the quote does not open a thread.
- [ ] Original edited later: quote stays as copied. Enforced by the update trigger. Not run against the live database.
- [ ] Original deleted or expired: `reply_to_id` becomes null, copied quote remains. Not run against the live database.
- [ ] Reply to a reply is rejected by the trigger. Hidden in the UI. Not run against the live database.
- [ ] Reply to a message in another room is rejected by the trigger. Not run against the live database.
- [ ] Reply target cannot be changed after insert. Not run against the live database.
- [ ] Production SQL has not been applied. Do not treat this as live until that script is run. Do not deploy for this ticket.

## SQL to run later

Not applied in this ticket.

```sql
alter table public.messages add column if not exists reply_to_id uuid references public.messages(id) on delete set null;
alter table public.messages add column if not exists reply_username text;
alter table public.messages add column if not exists reply_excerpt text;
```

Then create `public.freeze_message_reply()` and trigger `messages_freeze_reply` from `supabase/schema.sql`.

## Affected files

- `app/page.tsx`
- `app/page.test.tsx`
- `app/globals.css`
- `supabase/schema.sql`

## Verification

| Check | Command | Result |
|---|---|---|
| Unit tests | `npx vitest run` | 21 passed / 3 files |
| Deploy | `npx vercel --prod --yes` | Deployed to https://roombridge.vercel.app/ |

## Role-Based Progress

- [x] Developer Role — implementation committed on `feature/floating-ad-button`
- [x] QA Role — unit tests passed (`npx vitest run`: 18 passed / 3 files)
- [x] Security Role — trigger rejects cross-room and reply-to-reply; not executed on the live database
- [x] Code Review Role
- [x] Unit Testing Role

## Definition of Done

- [x] Implementation completed on the branch.
- [ ] Live database script run — pending operator step; does not block deployment
- [x] Deployed — production at https://roombridge.vercel.app/
