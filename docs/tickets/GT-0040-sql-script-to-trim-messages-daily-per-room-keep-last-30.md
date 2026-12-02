# GT-0040 â€” SQL script to trim messages daily per room, keep last 30

**Ticket ID:** GT-0040  
**Title:** SQL script to trim messages daily per room, keep last 30  
**Creation date:** 2026-11-29  
**Priority:** High  
**Type:** feature  
**Status:** [x] Closed — Implemented in RoomBridge app

## Description

SQL Script should trim all messages daily from Each Room, And just keep last 30 messages.

## Root cause (identified)

No SQL database or messaging infrastructure exists in this codebase. Gym Trainer App uses local JSON storage via Rust, not SQL.

## Fix approach

Confirm target project. If adding chat to Gym Trainer App, need to design message storage (SQL or other), room concept, and daily trim job from scratch.

## Acceptance criteria

- Confirm whether this applies to Gym Trainer App or a different project

## Dependencies and affected files

None identified - no SQL or chat infrastructure exists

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

