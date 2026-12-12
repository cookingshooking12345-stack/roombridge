# RoomBridge Ticket Index

**Project:** RoomBridge  
**Ticket prefix:** ZM4  
**Next number:** 0046

| Ticket ID | Title | Type | Priority | Status |
|---|---|---|---|---|
| ZM4-0001 | AdBanner component implementation | feature | high | [x] Closed |
| ZM4-0002 | AdBanner integration into chat page | feature | high | [x] Closed |
| ZM4-0003 | Ad configuration/data-driven content source | feature | medium | [x] Closed |
| ZM4-0004 | Responsive layout (desktop, tablet, mobile) | feature | medium | [x] Closed |
| ZM4-0005 | Accessibility (keyboard, focus, screen reader, contrast) | feature | high | [x] Closed |
| ZM4-0006 | Security review (isolation, URL validation, no chat data exposure) | security | high | [x] Closed |
| ZM4-0007 | Unit tests for AdBanner component | testing | medium | [x] Closed |
| ZM4-0008 | Acceptance criteria verification (all Section 8 criteria) | testing | high | [x] Closed |
| ZM4-0009 | Mobile responsiveness of the chat UI | feature | high | [x] Closed |
| ZM4-0010 | Shareable room URLs | feature | high | [x] Closed |
| ZM4-0011 | Realtime message reliability (optimistic update) | feature | high | [x] Closed |
| ZM4-0012 | Session persistence across page refresh | feature | high | [x] Closed |
| ZM4-0013 | Message polling fallback for Realtime failures | feature | high | [x] Closed |
| GT-0014 | Rate limiting on room creation and join endpoints | security | high | [x] Closed |
| GT-0015 | Message edit and delete | feature | high | [x] Closed |
| GT-0016 | Image lightbox / full-size view | feature | medium | [x] Closed |
| GT-0017 | Message search | feature | medium | [x] Closed |
| GT-0039 | Limit messages per room in UI to last 30, cap at 50 | feature | high | [x] Closed — Implemented in RoomBridge |
| GT-0040 | SQL script to trim messages daily per room, keep last 30 | feature | high | [x] Closed — Implemented in RoomBridge |
| GT-0041 | Emoji support in messages | feature | high | [x] Closed — Implemented in RoomBridge |
| ZM4-0018 | Chat header UI fix + incoming message notification sound | feature | high | [x] Closed |
| ZM4-0019 | Chat message alignment bug: all messages left-aligned | bug | high | [x] Closed |
| ZM4-0020 | Mobile chat UI: message actions row, composer scrollbar, typing space | bug | high | [x] Closed |
| ZM4-0021 | Composer: remove visible "Message" label, maximize textarea width, verify edit/delete | bug | high | [x] Closed |
| ZM4-0022 | Supabase schema: WITH CHECK on DELETE RLS policy causes SQL error | bug | critical | [x] Closed |
| ZM4-0023 | Messages not persisted after auth session refresh — userId/auth.uid() mismatch | bug | critical | [x] Closed |
| ZM4-0024 | Message fetch order wrong — ASC LIMIT 50 returns oldest 50, not latest | bug | high | [x] Closed |
| ZM4-0025 | Realtime connection failed — auto-refresh on CHANNEL_ERROR | bug | high | [x] Closed |
| ZM4-0026 | Incoming message notification sound plays twice — "Tukkkk Tukkkk" | feature | low | [x] Closed |
| ZM4-0027 | Message actions too far from bubble — compact vertical spacing | ui | medium | [x] Closed |
| ZM4-0028 | Hide message actions by default, show on click with highlight | ui | medium | [x] Closed |
| ZM4-0029 | Edit/delete message icons not working — missing auth header + edit form condition | bug | high | [x] Closed |
| ZM4-0030 | Edit form Save/Cancel buttons stacked vertically + save error handling | bug | high | [x] Closed |
| ZM4-0031 | Edit save fails: `edited_at` column missing from production database | bug | high | [x] Closed |
| ZM4-0032 | Edit doesn't reflect immediately in UI + no success toast for edit/delete | bug | high | [x] Closed |
| ZM4-0033 | Full-screen image lightbox popup | feature | high | [x] Closed |
| ZM4-0034 | Unable to send images: added error handling to sendMessage | bug | high | [x] Closed |
| ZM4-0035 | Cleanup expired edge function: trim to latest 30 messages per room | bug | high | [x] Closed |
| ZM4-0036 | Image upload: no visual feedback when file selected | bug | high | [x] Closed |
| ZM4-0037 | Lightbox shows broken image: raw path passed instead of signed URL | bug | high | [x] Closed |
| ZM4-0038 | Schedule cleanup-expired edge function every 48 hours (pg_cron) | feature | high | [x] Closed |
| ZM4-0039 | User last-activity tooltip on avatar click | feature | high | [x] Closed |
| ZM4-0040 | User online/offline presence via Supabase Realtime | feature | high | [x] Closed |
| ZM4-0041 | Frozen reply to a message | feature | high | [x] Closed — deployed |
| ZM4-0042 | Floating ad support button | feature | high | [x] Closed — deployed |
| ZM4-0043 | Draft auto-save to localStorage with debounce | feature | medium | [x] Closed — deployed |
| ZM4-0044 | Composer textarea not focused on page load or reply | bug | high | [x] Closed — deployed |
| ZM4-0045 | Load previous messages + scroll restoration + "See new messages" button | feature | high | [-] In progress — QA passed, awaiting user test |
