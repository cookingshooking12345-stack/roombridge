# GT-0015 — Message edit and delete

**Ticket ID:** GT-0015  
**Title:** Message edit and delete  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [-] Not started

## Description and expected outcome

Users can currently send messages but cannot edit or delete them after sending. This is a core chat UX gap — users make typos, send to the wrong room, or want to retract messages.

This ticket adds:
- **Edit**: Message owner can edit their own message content. The message shows an "edited" indicator. Edit history is not stored (simple replace).
- **Delete**: Message owner can delete their own message. The message is removed from the database and UI. Other users see the message disappear via Realtime/polling.
- **Ownership check**: Only the message author can edit or delete. RLS policies enforce this at the database level.

## Acceptance criteria

- Message author can edit their own message content (text only, not images)
- Edited message shows an "edited" indicator
- Message author can delete their own message
- Deleted message is removed from database and all connected clients' UI
- Non-authors cannot edit or delete (403 from API, RLS enforcement)
- Edit/delete only works on messages in the current room
- Editing/deleting updates the message timestamp or adds an edited_at field

## Dependencies and affected files

- Depends on: ZM4-0013 (message polling fallback — needed so deletes propagate if Realtime fails)
- Affected files: `app/api/rooms/messages/[id]/route.ts` (new), `app/page.tsx` (edit/delete UI), `supabase/schema.sql` (edited_at column, RLS policies)

## Implementation notes

- Add `edited_at` column to `messages` table
- Add RLS policies: users can update/delete only their own messages (`user_id = auth.uid()`)
- API route: `PATCH /api/rooms/messages/[id]` for edit, `DELETE /api/rooms/messages/[id]` for delete
- UI: Edit button on own messages opens inline editor; Delete button confirms before deleting
- Edited messages show "edited" text below the message
- Deleted messages removed from `messages` state immediately (optimistic), with Realtime/polling as backup

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Pending |
| Lint | `npx eslint .` | Pending |
| Build | `npm run build` | Pending |
| Unit tests | Route tests for edit/delete | Pending |
| Manual | Edit own message, confirm "edited" indicator | Pending |
| Manual | Delete own message, confirm removal from UI | Pending |
| Manual | Try to edit/delete another user's message, confirm 403 | Pending |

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
- Remaining risks: Edit history not stored (simple replace); message edits don't trigger Realtime broadcast if Realtime is down (polling fallback covers this).