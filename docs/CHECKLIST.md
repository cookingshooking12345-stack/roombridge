# RoomBridge Project Checklist

## Ticket prefix: ZM4
## Next ticket number: 0044

### Project setup

- [x] docs/README.md — Project documentation index
- [x] docs/PROJECT_OVERVIEW.md — Stack, baseline, goals
- [x] docs/ARCHITECTURE.md — System architecture, data model, security boundaries
- [x] docs/REQUIREMENTS.md — Functional and non-functional requirements
- [x] docs/CHECKLIST.md — This file (current)
- [x] docs/tickets/README.md — Ticket index
- [x] docs/SECURITY.md — Code review recorded. Live RLS not tested.
- [x] docs/TESTING.md — Commands and limits recorded.
- [x] docs/DEPLOYMENT.md — Steps recorded. No live deploy confirmed.
- [x] docs/SUPABASE_SETUP.md — operator Supabase steps
- [x] docs/ADS_REVENUE.md — how a placement gets paid

### Dismissible Ad Banner feature (from RoomBridge_Dismissible_Ad_Banner_Specification.md)

- [-] ZM4-0001 — AdBanner component exists in `app/components/AdBanner.tsx`. Verified by tests.
- [-] ZM4-0002 — Banner is rendered above the composer in `app/page.tsx`. Verified by page test and build.
- [-] ZM4-0003 — Ad config is env-driven via `NEXT_PUBLIC_AD_*` vars in `lib/ads.ts`. `example.com` removed from source code. Operator must set `NEXT_PUBLIC_AD_DESTINATION_URL` and `NEXT_PUBLIC_AD_IS_ACTIVE=true` in `.env.local`.
- [-] ZM4-0004 — Container query and safe-area padding exist. Not checked on a device.
- [-] ZM4-0005 — Labels, focus rings, and live errors exist. Contrast and screen reader not signed off.
- [-] ZM4-0006 — https-only URL check exists. Security review written in `docs/SECURITY.md`.
- [-] ZM4-0007 — Banner and route tests exist. `npx vitest run`: 17 passed, 3 files.
- [-] ZM4-0008 — Build, lint, type check, and tests all pass live against the configured project (`npx vitest run`: 17 passed). QA sign-off blocked on phone keyboard test.
- [-] ZM4-0009 — Mobile CSS exists. Keyboard and 320px layout not verified on a device.

### New features (shareable URLs, real-time reliability)

- [x] ZM4-0010 — Shareable room URLs (`?room=`) — auto-populates room name on load, updates URL after join, Copy link button in header. Closed 2026-11-28.
- [x] ZM4-0011 — Realtime message reliability — optimistic update in sendMessage so messages appear immediately without waiting for Realtime. Closed 2026-11-28.
- [x] ZM4-0012 — Session persistence across page refresh — restores room, username, user ID from localStorage on reload. Closed 2026-11-28.
- [x] ZM4-0013 — Message polling fallback — 3-second poll for new messages when Realtime is unavailable. Closed 2026-11-28.

### New features (rate limiting, message edit/delete, image lightbox, search)

### New features (rate limiting, message edit/delete, image lightbox, search)

- [x] GT-0014 — Rate limiting on room creation and join endpoints — prevents password guessing and room creation spam
- [x] GT-0015 — Message edit and delete — message owners can edit or retract their own messages
- [x] GT-0016 — Image lightbox / full-size view — click uploaded images to view at full size with download
- [x] GT-0017 — Message search — filter room messages by content

### New features (message management, UI improvements)

- [x] GT-0039 — Limit messages per room in UI to last 30, cap at 50 — implemented in chat UI
- [x] GT-0040 — SQL script to trim messages daily per room, keep last 30 — added trim_messages_per_room() function to schema.sql
- [x] GT-0041 — Emoji support in messages — emoji picker already implemented in chat UI

### New features (header fix + notification sound)

- [x] ZM4-0018 — Chat header UI fix + incoming message notification sound — header CSS fix applied; `public/audio/message-pop.mp3` downloaded; notification plays on remote message insert; autoplay gated behind first user gesture.
- [x] ZM4-0019 — Chat message alignment bug — CSS `align-self:flex-end` replaced with `margin-left:auto` on `.message.mine`; removed then restored `setUserId(savedUserId)` from localStorage restore (stale userId caused join regression); `data-own` attribute added to message articles.
- [x] ZM4-0020 — Mobile chat UI — `.message-actions` flex row for edit/delete buttons (44×44px touch targets); composer `<input>` → `<textarea>` with `overflow-y:auto` scrollbar and `min-height:1.5em`/`max-height:9em` for typing space; Enter-without-shift sends, Shift+Enter newline.
- [x] ZM4-0021 — Composer: removed visible `<label>Message</label>`; added `aria-label="Message"` to `<textarea>` for accessibility; textarea takes max width via `flex:1`; verified edit/delete API routes (PATCH/DELETE) have auth + ownership checks (401/404/403).
- [x] ZM4-0022 — Supabase schema: changed `WITH CHECK` to `USING` on `public.messages` DELETE RLS policy (line 61); `WITH CHECK` is invalid on DELETE policies, caused `ERROR: 42601`. All 11 policies now use correct clause type.
- [x] ZM4-0023 — Messages not persisted after auth session refresh — root cause: `userId` client state diverges from `auth.uid()` when anonymous session expires. Fix: (1) added `members can join rooms` INSERT RLS policy on `room_members` (`with check (user_id = auth.uid())`); (2) Effect 2 re-syncs `room_members` membership when auth UUID changes; (3) `joinRoom()` syncs `userId` state from auth session after joining.
- [x] ZM4-0024 — Message fetch order wrong — all 4 message queries (initial fetch, Effect 2 re-fetch, joinRoom fetch, poll function) changed from `ORDER BY created_at ASC LIMIT 50` to `DESC LIMIT 50` with `.reverse()` for display. Poll function updated `data[data.length - 1]` → `data[0]` for latest ID detection and `[...data].reverse()` before filtering new messages. UI now shows latest 30 messages with most recent at bottom.
- [x] ZM4-0025 — Realtime connection failed — `channel.subscribe` callback now auto-reloads the page on `CHANNEL_ERROR` instead of showing a permanent error. sessionStorage guard (`rb_reload_on_channel_error`) prevents infinite reload loops if connection is genuinely down; flag clears on `SUBSCRIBED` so future drops can also auto-recover.
- [x] ZM4-0026 — Incoming message notification sound plays twice — `playRemoteMessageSound()` now plays the audio twice with ~180ms gap between plays (like "Tukkkk Tukkkk"), only for remote messages. No performance impact — MP3 is preloaded, no new network requests.
- [x] ZM4-0027 — Message actions too far from bubble — compact vertical spacing: `.chat-area` gap 18px→6px, `.message` gap 10px→6px, `.bubble-wrap` gap 5px→0px (icons directly below bubble), `.tool` button 35px→32px, `.tool svg` icon 18px→14px; mobile chat-area padding reduced (10px at ≤600px, 8px at ≤480px).
- [x] ZM4-0028 — Hide message actions by default, show on click with highlight: added `selectedMessageId` state; clicking a message highlights it with a mint border + subtle shadow and reveals edit/delete icons just below the bubble (owner messages only); clicking again deselects; clicking a different message switches selection. Image clicks open lightbox without toggling selection.
- [x] ZM4-0029 — Edit/delete message icons not working — root cause: both PATCH (edit) and DELETE fetch calls to `/api/rooms/messages/[id]` were missing the `Authorization: Bearer <access_token>` header that the API route requires, so both always returned 401 "Session expired." Fix: added `supabase.auth.getSession()` and the Bearer header to both calls (same pattern as `joinRoom()`). Secondary fix: edit form condition `m.edited_at && editingMessageId === m.id` changed to just `editingMessageId === m.id` so clicking Edit on a never-edited message shows the edit form instead of stranding the user; added `stopPropagation` on the edit input to prevent deselecting while typing.
- [x] ZM4-0030 — Edit form Save/Cancel buttons stacked vertically + save error handling — `.edit-form` had no CSS (defaulted to block layout); added `.edit-form{display:flex;flex-direction:column;gap:6px;width:100%}`, full-width input, `.edit-form .actions{display:flex;gap:8px}` row for side-by-side Save/Cancel buttons, and non-square button styling. Also improved `handleEditMessage` in `app/page.tsx`: validates session exists before fetching, rejects empty input with "Message cannot be empty.", shows "Session expired. Please rejoin the room." when no session, and surfaces the actual API error message instead of a generic "Failed to edit message."
- [x] ZM4-0031 — Edit save fails: `edited_at` column missing from production database — `PATCH /api/rooms/messages/[id]` called `admin.from('messages').update({ content: ..., edited_at: ... })` but production DB lacks the `edited_at` column (exists in `supabase/schema.sql` line 27 but never migrated). Removed `edited_at` from the UPDATE object so edit save works without schema changes.
- [x] ZM4-0032 — Edit doesn't reflect immediately in UI + no success toast — `handleEditMessage` now updates local `messages` state with the edited content from the API response immediately after save (instead of waiting for polling). Added toast state showing "Message edited." / "Message deleted." with auto-dismiss after 3s and screen-reader announcement. CSS `.toast` added to `app/globals.css`.
- [x] ZM4-0033 — Full-screen image lightbox popup — `ImageMessage` no longer opens `<a target="_blank">`; clicking an image opens a full-screen lightbox overlay with ✕ close button and backdrop click to close. Mobile responsive: image `max-height:80vh`, close button 44×44px touch target. Lightbox JSX moved from landing page return to chat screen return. CSS `.lightbox-backdrop`, `.lightbox-content`, `.lightbox-img`, `.lightbox-close` added to `app/globals.css`.
- [x] ZM4-0034 — Unable to send images: `sendMessage` in `app/page.tsx` had no try/catch around Supabase storage upload or message insert — failures were unhandled rejections with no user-visible error. Added try/catch/finally so upload failures show "Image upload failed.", insert failures show "Failed to send message.", and busy state always resets. Deployed to production. Root cause not yet identified — when user retries, they'll see the specific error instead of silent failure.
- [-] ZM4-0035 — Cleanup expired edge function: trim to latest 30 messages per room — `supabase/functions/cleanup-expired/index.ts` only deleted messages older than 72h but never trimmed rooms to latest 30 messages. Added `db.rpc('trim_messages_per_room')` call after expiry delete (RPC function exists in `supabase/schema.sql` lines 115-132 but must be migrated to production DB). Env var names changed to `SUPA_URL` and `SUPA_SERVICE_ROLE_KEY`. Response now includes `trimmedMessages` count.
- [-] ZM4-0036 — Image upload: no visual feedback when file selected — the file input is `hidden` so selecting an image showed no change. Added `selectedFileName` state; file input `onChange` captures the filename; a `.selected-file-chip` below the composer shows "📎 <filename>" with a ✕ remove button that clears the selection. Send button stays disabled until text is entered or a file is selected.
- [-] ZM4-0037 — Lightbox shows broken image: raw path passed instead of signed URL — `ImageMessage` passed raw `m.image_path` to `setLightboxImage` instead of the signed URL it created internally. Fixed `ImageMessage` to call `onClick?.(url)` with the signed URL; type signature `onClick?: (url: string) => void`; parent passes `onClick={url => setLightboxImage(url)}`. Lightbox now displays the enlarged image correctly.
- [x] ZM4-0038 - Schedule cleanup-expired edge function every 48 hours - Vercel Schedules doesn't support multi-day cadences well. Added pg_cron + pg_net extensions and `cron.schedule('cleanup-expired-every-48-hours', '0 */48 * * *', ...)` to `supabase/schema.sql`. The schedule calls `https://vcisrvlcdbvhtktpbybr.functions.supabase.co/functions/v1/rapid-handler` via `net.http_post` with no auth headers. Edge function auth disabled. Fixed `trim_messages_per_room()` SQL bug (`max(created_at)` → `created_at`). User must: (1) disable auth on rapid-handler edge function, (2) enable pg_cron + pg_net extensions, (3) run schema.sql to register the job.
- [x] ZM4-0039 - User last-activity tooltip on avatar click - Added `last_active_at` column to `room_members`, updated on `joinRoom()` and `sendMessage()`, avatar click shows tooltip with relative time, closes on document click. CSS `.tooltip` styles added.
- [x] ZM4-0041 — Frozen reply. Reply shows on another person's selected original message. Quote is copied at insert. Deployed to https://roombridge.vercel.app/. Live SQL not run.
- [x] ZM4-0042 — Floating ad support button. Floating draggable circle on every chat screen. Click opens flyout, opens ad in new window after 800ms. `showads` flag on `public.rooms` defaults to true, only changeable via SQL. Deployed to https://roombridge.vercel.app/. `showads` SQL migration applied to production.
- [x] ZM4-0043 — Draft auto-save to localStorage with debounce. 300ms debounced save to single `rb_draft` key. Draft restored on page refresh, cleared on logout and successful send. Deployed to https://roombridge.vercel.app/.
- [x] ZM4-0044 — Composer textarea not focused on page load or reply. `messageRef` attached to textarea; auto-focus on room load/switch via useEffect; Reply button focus works. Deployed to https://roombridge.vercel.app/.
- [-] ZM4-0045 — Load previous messages + scroll restoration + "See new messages" button. "Load previous" button stays on top of chat, loads 30 older messages per click, preserves scroll position. "See new messages ↓" button appears when new messages arrive while viewing older. Connectivity refresh restores older messages + scroll position via `rb_msg_page` localStorage key. Implemented, QA passed, awaiting user manual test. Not deployed.

### QA and release

- [x] Full build passes (`npm run build`) — passed 2026-11-29 against configured Supabase project
- [x] Lint passes (`npx eslint .`) — 0 errors, 0 warnings
- [x] TypeScript check passes (`npx tsc --noEmit`) — passed
- [x] Security review written in `docs/SECURITY.md` — code review only
- [ ] QA sign-off — blocked on a device keyboard check
