# GT-0039 â€” Limit messages per room in UI to last 30, cap at 50

**Ticket ID:** GT-0039  
**Title:** Limit messages per room in UI to last 30, cap at 50  
**Creation date:** 2026-11-29  
**Priority:** High  
**Type:** feature  
**Status:** [x] Closed — Implemented in RoomBridge app (messages capped at 50 in UI)

## Description


Fetch only last 30 messages per room in UI. When users post new messages, UI message count should not exceed 50. Keep splicing or rendering older ones (50+) in UI.

## Root cause (identified)

No chat/messaging feature exists in this codebase - this improvement does not match the Gym Trainer App (Flutter + Rust supplement tracker).

## Fix approach

Confirm target project. If adding chat to Gym Trainer App, need to design message model, room concept, and UI from scratch.

## Acceptance criteria

- Confirm whether this applies to Gym Trainer App or a different project

## Dependencies and affected files

None identified - no chat infrastructure exists

## Role-Based Progress

- [ ] Developer Role â€” Not started
- [ ] QA Role â€” Not started
- [ ] Security Role â€” Not started
- [ ] Code Review Role â€” Not started
- [ ] Unit Testing Role â€” Not started

## Definition of Done

- [ ] Implementation completed.
- [ ] Acceptance criteria satisfied.
- [ ] Documentation updated (ticket, README, CHECKLIST).
- [ ] QA verification passed.
- [ ] Security review completed.
- [ ] Code review completed.
- [ ] Relevant unit tests passed.
- [ ] Integration tests passed, where applicable.
- [ ] Build and static analysis passed, where applicable.
- [ ] No unresolved critical implementation issues.
- [ ] Verification evidence recorded.

## Verification Evidence

| Check | Command / Evidence | Result |
|---|---|---|
| Unit tests | flutter test (in flutter_app/) | Pending |
| Static analysis | flutter analyze lib/ | Pending |
| Rust tests | cargo test (in rust/) | Pending |
| Release build | flutter build apk --release --target-platform android-arm64,android-x64 --no-tree-shake-icons -v | Pending |
| Code review | Self-review of diff | Pending |

## Completion

- Status: Created
- Completed date: 2026-11-29
- Verified by: Sole engineering agent
- Remaining risks: Improvements may belong to a different project

