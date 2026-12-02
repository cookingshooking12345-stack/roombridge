# GT-0014 — Rate limiting on room creation and join endpoints

**Ticket ID:** GT-0014  
**Title:** Rate limiting on room creation and join endpoints  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** security  
**Status:** [-] Not started

## Description and expected outcome

Currently, `/api/rooms/create` and `/api/rooms/join` have no rate limiting. An attacker could spam room creation or brute-force room passwords. The RoomBridge Functional Document Section 2 (Production hardening) explicitly lists "Add rate limiting and abuse protection" as a Phase 2 requirement.

This ticket adds rate limiting to both endpoints so that:
- Room creation is limited per IP (e.g., 5 rooms per minute)
- Join attempts are limited per IP per room (e.g., 10 attempts per minute per room)
- Excessive requests return HTTP 429 with a retry-after hint

## Acceptance criteria

- `/api/rooms/create` returns HTTP 429 when more than N requests come from the same IP in a time window
- `/api/rooms/join` returns HTTP 429 when more than N failed attempts come from the same IP for the same room
- Rate limit headers (`Retry-After`) are included on 429 responses
- Legitimate users are not blocked under normal usage
- Rate limits are configurable via environment variables

## Dependencies and affected files

- Affected files: `app/api/rooms/create/route.ts`, `app/api/rooms/join/route.ts`, `app/lib/rate-limit.ts` (new)

## Implementation notes

- Use an in-memory Map for rate limit counters (simple, no new dependencies)
- Key rate limits by IP address (`request.headers.get('x-forwarded-for')` or socket remote address)
- Separate counters for create and join endpoints
- Join rate limit keyed by `ip:roomName` to prevent one room from blocking another
- Reset counters after the time window expires
- Do not store IP addresses persistently (privacy)

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Pending |
| Lint | `npx eslint .` | Pending |
| Build | `npm run build` | Pending |
| Unit tests | Route tests for rate limiting | Pending |
| Manual | Rapid requests return 429 | Pending |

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
- Remaining risks: In-memory rate limits reset on server restart; for production, consider Redis-backed rate limiting.