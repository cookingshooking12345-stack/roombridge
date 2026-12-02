# ZM4-0006 — Security review (isolation, URL validation, no chat data exposure)

**Ticket ID:** ZM4-0006  
**Title:** Security review (isolation, URL validation, no chat data exposure)  
**Creation date:** 2026-11-28  
**Priority:** high  
**Type:** security  
**Status:** [ ] Not started

## Description and expected outcome

Perform a security review of the AdBanner feature per `RoomBridge_Dismissible_Ad_Banner_Specification.md` Section 6. Ensure advertisement rendering and click handling are isolated from chat-message handling. No room passwords, private messages, uploaded photos, usernames, or other chat content exposed to advertiser or ad destination. No destination URLs constructed from untrusted message content. No ad-provided HTML or scripts injected into the application.

## Acceptance criteria

- Ad rendering isolated from chat-message handling
- No chat data (room passwords, messages, photos, usernames) exposed to advertiser
- Destination URLs validated/allowlisted; no empty, malformed, or untrusted destinations
- No ad-provided HTML or scripts injected; approved text and image fields rendered as escaped content
- External links open with `target="_blank"` and `rel="noopener noreferrer"`
- Click/impression analytics (if added later) do not collect message contents or sensitive room data

## Dependencies and affected files

- Depends on: ZM4-0001 (AdBanner component), ZM4-0002 (integration), ZM4-0003 (ad configuration)
- Affected files: `app/components/AdBanner.tsx`, `app/page.tsx`, `app/lib/ads.ts` or similar

## Implementation notes

- Validate destination URL before rendering; use allowlist or URL parsing checks
- Render ad text as escaped content (no `dangerouslySetInnerHTML`)
- Component receives only the ad config object — no access to chat state, messages, or user data
- Close control stops event propagation to avoid triggering banner click

## Verification commands and results

| Check | Command / Evidence | Result |
|---|---|---|
| Security grep | `grep -rn "dangerouslySetInnerHTML\|innerHTML\|eval(" app/components/AdBanner.tsx` | Pending |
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
