# Project Overview — RoomBridge

## Summary

RoomBridge is a private, temporary chat application that enables password-protected, ephemeral chat rooms. Messages and photos are automatically deleted after 72 hours. No email/password account is required — users sign in anonymously via Supabase Auth.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | CSS modules / global CSS (DM Sans, Manrope fonts) |
| Backend | Next.js API routes, Supabase Edge Functions |
| Database | Supabase PostgreSQL with Row-Level Security (RLS) |
| Realtime | Supabase Realtime (private channels, broadcasts) |
| Storage | Supabase Storage (private `chat-images` bucket, 5 MB limit) |
| Auth | Supabase Auth (anonymous sign-in) |
| Password hashing | bcryptjs (server-side) |

## Current baseline

- Anonymous Supabase Auth sessions
- Room creation and joining with password protection (bcrypt)
- Live database messages via Supabase Realtime
- Typing indicators via Realtime broadcasts (ephemeral)
- Emoji reactions and image uploads (up to 5 MB)
- 72-hour retention cleanup via Edge Function (every 15 minutes)
- Latest 300 messages displayed within the last 72 hours

## Planned feature: Dismissible Advertisement Banner

A bottom-of-chat advertisement banner that appears immediately above the message composer. See `RoomBridge_Dismissible_Ad_Banner_Specification.md` for full requirements.
