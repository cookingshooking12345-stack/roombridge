# User Last-Activity Tooltip Design

**Date:** 2026-12-02
**Ticket:** ZM4-0039
**Branch:** feature/user-last-activity

## Intent and Why

When viewing chat messages, users cannot tell whether another participant is currently active or when they were last active. Clicking a user's avatar should reveal their last-activity time in a tooltip, helping users gauge responsiveness and presence in the room.

## Goals / Non-Goals / Anti-Goals

**Goals:**
- Show "Active X ago" / "Inactive for X" / "Joined X ago" tooltip on avatar click
- Tooltip closes when clicking anywhere else (document click)
- Clicking avatar does not toggle message selection
- Works for users who joined but never messaged

**Non-Goals:**
- Real-time presence (WebSocket-based online/offline)
- Activity history beyond last-active timestamp
- Cross-room activity tracking

**Anti-Goals:**
- Showing activity for users not in the current room
- Persistent last-active display (tooltip only)

## Constraints

- Supabase Edge Functions require valid JWT in `Authorization` header; pg_cron can't provide one → rapid-handler auth disabled (already done in ZM4-0038)
- pg_cron cleanup runs every 48 hours; must not interfere
- No new dependencies; use existing Supabase client and React state
- Must work on mobile (tap to show) and desktop (click to show)

## Approach: Add `last_active_at` to `room_members`

**Selected approach (A):** Add `last_active_at timestamptz` column to `room_members`. Update it in `joinRoom()` and `sendMessage()`. Query it on avatar click.

### Data flow

1. `joinRoom()` → after successful join, set `last_active_at = now()` for the joining user in `room_members`
2. `sendMessage()` → after successful insert, update `last_active_at = now()` for the sender in `room_members`
3. Avatar click → `stopPropagation`, query `room_members` for `user_id` + `room_id`, read `last_active_at`, format as relative time, show tooltip
4. Document click → close tooltip

### Tooltip states

| last_active_at value | Display text |
|---|---|
| null (should not happen after migration) | "Activity unknown" |
| Within last 60 seconds | "Active now" |
| Within last 60 minutes | "Active {minutes} minutes ago" |
| Within last 24 hours | "Active {hours} hours ago" |
| Older than 24 hours | "Inactive for {days} days" |
| User's own avatar | No tooltip |

### Schema change

```sql
alter table public.room_members add column if not exists last_active_at timestamptz;
```

### Updated SQL functions in schema.sql

- `joinRoom()` path: add `UPDATE room_members SET last_active_at = now() WHERE room_id = ? AND user_id = ?`
- `sendMessage()` path: add `UPDATE room_members SET last_active_at = now() WHERE room_id = ? AND user_id = ?`

## Parts of the How

1. **Schema:** `alter table public.room_members add column if not exists last_active_at timestamptz;`
2. **joinRoom():** After successful room join, run `UPDATE public.room_members SET last_active_at = now() WHERE room_id = $1 AND user_id = $2`
3. **sendMessage():** After successful message insert, run `UPDATE public.room_members SET last_active_at = now() WHERE room_id = $1 AND user_id = $2`
4. **Avatar click handler:** `stopPropagation`, set `tooltipUserId` + `tooltipUserName`, compute relative time from `last_active_at`
5. **Tooltip component:** Absolutely positioned near avatar, shows formatted time, closes on document click
6. **CSS:** `.tooltip` styles for positioning, arrow, background, text

## What's Left to the Builder

- Format function for relative time (minutes/hours/days)
- Tooltip positioning logic (flip if near screen edge)
- Integration test for avatar click → tooltip display
- Unit test for relative time formatting

---

## Approaches Considered

| Approach | Trade-off | Why not selected |
|---|---|---|
| B: Compute from `messages` MAX(created_at) | No migration needed, but misses users who joined without messaging | Less accurate; doesn't show "joined but never messaged" |
| C: Hybrid last_active_at + message fallback | Most accurate but more complex query logic | Approach A is sufficient; add fallback later if needed |

Approach A selected: one column, one source of truth, covers join + message activity.

---

**Status:** Awaiting human approval before implementation.
