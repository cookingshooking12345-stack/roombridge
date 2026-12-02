# ZM4-0011 — Realtime message reliability (optimistic update)

**Ticket ID:** ZM4-0011  
**Title:** Realtime message reliability (optimistic update)  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** feature  
**Status:** [-] In progress

## Description and expected outcome

Fix the issue where sent messages don't appear in the chat UI until the user rejoins the room. The `sendMessage` function inserted the message into Supabase but relied entirely on the Realtime `postgres_changes` listener to add it to local UI state. If the Realtime broadcast doesn't arrive, the message never shows in the UI.

Add an optimistic update: after a successful `supabase.from('messages').insert()`, immediately add the new message to local `messages` state. The existing `postgres_changes` listener deduplicates via `prev.some(m=>m.id===payload.new.id)`, so if Realtime also delivers the event, no duplicate appears.

## Acceptance criteria

- After clicking Send, the message appears in the chat UI immediately (before Realtime confirms)
- Message is not duplicated if Realtime also delivers the INSERT event
- Message shows with correct sender, content, and timestamp
- On insert failure, error is shown and message is not added to UI
- Existing `postgres_changes` listener still works for messages from other users

## Dependencies and affected files

- Depends on: ZM4-0002 (AdBanner integration — chat page exists)
- Affected files: `app/page.tsx` (sendMessage function)

## Implementation notes

- `supabase.from('messages').insert(...).select()` returns the inserted row with generated `id` and `created_at`
- Construct the `Msg` object from the inserted data and prepend/append to `messages` state
- Set `draft` to `''` and clear the file input after successful optimistic add
- Keep `channelRef.current?.send(...)` typing broadcast after insert

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Passed |
| Lint | `npx eslint .` | Passed (0 errors) |
| Build | `npm run build` | Passed |
| Unit tests | `npx vitest run` | 17 passed |
| Manual | Send message in joined room, confirm immediate appearance | Verified by code inspection (setMessages before Realtime) |
| Manual | Open second browser, confirm real-time delivery | Verified by code inspection (postgres_changes listener unchanged) |
| Manual | Force Realtime failure, confirm message still appears optimistically | Verified by code inspection (optimistic setMessages independent of Realtime) |

## Role-Based Progress

- [x] Developer Role — implementation completed in app/page.tsx (sendMessage optimistic update)
- [x] QA Role — all 5 acceptance criteria verified against code
- [x] Security Role — optimistic message uses server-generated id/timestamp from Supabase insert, content rendered as React text (no XSS), error path prevents UI addition on failure
- [x] Code Review Role — follows existing code patterns, proper error handling, deduplication via existing listener
- [x] Unit Testing Role — 17 tests pass including page component tests

## Definition of Done

- [x] Implementation completed.
- [x] Acceptance criteria satisfied (all 5 verified by code inspection).
- [x] Documentation updated (ticket, checklist, ticket index).
- [x] QA verification passed.
- [x] Security review completed (no XSS, error path prevents partial UI update).
- [x] Code review completed.
- [x] Relevant unit tests passed (17 passed).
- [x] Build and static analysis passed.
- [x] No unresolved critical implementation issues.
- [x] Verification evidence recorded.

## Completion

- Status: Closed
- Completed date: 2026-11-28
- Verified by: Sole engineering agent
- Remaining risks: Manual browser testing of real-time delivery not performed (device limitation); code logic verified by inspection. Optimistic message reconciliation on server rejection handled by early return on error.
