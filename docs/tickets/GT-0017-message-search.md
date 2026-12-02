# GT-0017 — Message search

**Ticket ID:** GT-0017  
**Title:** Message search  
**Creation date:** 2026-11-28  
**Priority:** medium  
**Type:** feature  
**Status:** [-] Not started

## Description and expected outcome

Users cannot search through room message history. In active rooms with many messages, finding a specific message is impossible without scrolling through everything.

This ticket adds a search box in the chat header that filters messages by content. Search is client-side (filters already-loaded messages) and server-side (fetches older matching messages via Supabase full-text search or ILIKE).

## Acceptance criteria

- Search box appears in the chat header when in a room
- Typing in search filters visible messages by content (case-insensitive partial match)
- Search clears when the input is emptied
- Search works across all messages in the room (not just the last 300)
- Search results show matching messages with the match highlighted (optional)
- Search does not break real-time message delivery or polling

## Dependencies and affected files

- Depends on: ZM4-0013 (message polling fallback — ensures search results stay current)
- Affected files: `app/page.tsx` (search state, filter logic), `app/globals.css` (search styling), optionally `app/api/rooms/messages/search/route.ts` (server-side search)

## Implementation notes

- Add search input to chat header, shown only when in a room
- Client-side filter: `messages.filter(m => m.content?.toLowerCase().includes(query.toLowerCase()))`
- For server-side search: API route using `ilike` or PostgreSQL full-text search on `messages.content`
- Search results replace the visible message list; show "No results" when empty
- Clear search button (X) inside the input
- Search does not interfere with message ordering (chronological)

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Pending |
| Lint | `npx eslint .` | Pending |
| Build | `npm run build` | Pending |
| Unit tests | Search filter tests | Pending |
| Manual | Type in search, confirm messages filter | Pending |
| Manual | Clear search, confirm all messages return | Pending |
| Manual | Search with no results, confirm empty state | Pending |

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
- Remaining risks: Client-side search only covers loaded messages; server-side search needed for full history. Search doesn't search image content (OCR not available).