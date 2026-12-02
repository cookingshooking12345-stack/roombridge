# RoomBridge — Functional & Technical Project Document

**Document type:** Product requirements, functional specification and implementation guide  
**Project:** RoomBridge  
**Version:** 1.0  
**Updated:** 28 November 2026  
**Status:** Describes the supplied starter code. Live Supabase setup, deployment and build verification remain separate tasks.

---

## 1. Product overview

RoomBridge is a browser-based private room chat application. A person enters a display username, room name and room password. One person creates a room; another person enters the exact same room name and password to join it. Members can exchange real-time text messages, emojis and photos.

The application does not require email registration. It uses Supabase Anonymous Authentication to establish a browser identity. Room passwords are verified on the server and stored as bcrypt hashes.

Messages and uploaded photos are intended to be temporary. The retention period is **72 hours (three days)**. A scheduled cleanup function removes expired photo objects first and then deletes their message rows.

**Retention wording:** messages from the most recent three days remain available. Messages older than 72 hours are eligible for automatic deletion. Because cleanup is scheduled every 15 minutes, deletion is not guaranteed at the exact 72-hour second.

### Product goals

- Create and join private rooms using a shared room name and password.
- Isolate each room's membership, messages and photos.
- Deliver messages in real time without refreshing.
- Show typing activity to other room members.
- Support text, emoji and image messages.
- Automatically remove expired messages and associated image objects.
- Provide a responsive desktop/mobile browser experience.

### Non-goals in the current starter

Voice/video calls, E2EE, read receipts, message editing, reactions, push notifications, user profiles, email/social login, moderation tools, public room discovery and guaranteed two-person-only rooms are not implemented.

---

## 2. Users and core concepts

### User
A user supplies a display username when joining. Supabase Auth provides an anonymous user ID and session token.

- Username is a display label, not a globally unique account.
- A user can use a different username in another room.
- Clearing browser storage or changing browser/device may lose access to the anonymous session.
- There is no account recovery flow in this version.

### Room
A password-protected conversation space.

- Room name: 3–40 characters.
- Current creation API accepts letters, numbers, underscore and hyphen.
- Room names are unique and case-sensitive under the default PostgreSQL text comparison.
- Password: 8–72 characters.
- Password is stored as a bcrypt hash (cost factor 12), never as plaintext.

### Membership
A row associates a Supabase Auth user ID with a room and display username. Membership is the authorization record used by RLS, Storage policies and private Realtime channel policies.

### Message
A message belongs to one room and one authenticated user. It may contain text only, an image only, or text and an image together. Empty messages are rejected by a database constraint.

### Typing event
Typing activity is ephemeral Realtime Broadcast data. It is not saved in PostgreSQL as a chat message.

---

## 3. Functional requirements

| ID | Requirement | Expected behavior |
|---|---|---|
| FR-001 | Anonymous session | Restore an existing Supabase session or create an anonymous session on page load. |
| FR-002 | Username | Accept a display name of 1–24 characters. |
| FR-003 | Room name | Accept a room name for creation or joining. |
| FR-004 | Room password | Require the room password. |
| FR-005 | Create room | Validate input, hash password and create a unique room. |
| FR-006 | Join room | Validate access token and password, then upsert membership. |
| FR-007 | Room isolation | Non-members cannot read room messages or photos through client access. |
| FR-008 | History | Load up to 300 messages from the preceding 72 hours. |
| FR-009 | Live messages | Deliver new messages through Supabase Realtime Postgres Changes. |
| FR-010 | Text | Send messages up to 4,000 characters. |
| FR-011 | Photos | Upload allowed images up to 5 MB. |
| FR-012 | Emojis | Insert built-in emojis into the draft. |
| FR-013 | Typing | Show a temporary typing indicator to other members. |
| FR-014 | Leave | Remove own membership and return to the landing screen. |
| FR-015 | Message expiry | Delete message rows older than 72 hours through scheduled cleanup. |
| FR-016 | Photo expiry | Delete expired Storage objects before deleting their message rows. |
| FR-017 | Responsive UI | Keep join and chat usable on mobile and desktop. |

---

## 4. User journeys

### 4.1 First user creates a room

1. User opens RoomBridge.
2. Browser restores a Supabase session or creates an anonymous session.
3. User enters a username, e.g. `Alex`.
4. User enters a room name, e.g. `TestXyz`.
5. User enters a password of at least eight characters.
6. User selects **Create a new room**.
7. Browser calls `POST /api/rooms/create`.
8. Server validates the name and password and hashes the password with bcrypt.
9. Server inserts the room. A duplicate name is rejected.
10. UI calls the join endpoint so the creator becomes a member.
11. Recent history loads and the client subscribes to room events.

### 4.2 Second user joins

1. A second person opens RoomBridge in another browser/device.
2. Their browser creates/restores its own anonymous session.
3. They enter a username, exact room name `TestXyz`, and the same password.
4. They select **Join room**.
5. Browser sends its Supabase access token to `POST /api/rooms/join`.
6. Server validates the token with Supabase Auth.
7. Server finds the room and compares the supplied password to the bcrypt hash.
8. Server upserts membership.
9. The second user enters the same chat.
10. Both members can exchange messages in real time.

### 4.3 Send a text message

1. Member types in the composer.
2. Client broadcasts typing state.
3. Member presses Enter or clicks Send.
4. Client inserts a row into `public.messages`.
5. RLS checks the user's membership, user ID and username.
6. Supabase Realtime delivers the inserted row to subscribed members.
7. Clients append the message to the conversation.

### 4.4 Send a photo

1. Member selects an image.
2. Client checks image MIME prefix and 5 MB size limit.
3. Client uploads to private `chat-images` bucket under `<room-uuid>/<random-id>-<filename>`.
4. Storage RLS checks room membership.
5. Client inserts a message row with the image path and optional text.
6. Other members receive the message row through Realtime.
7. Clients generate a signed URL (currently valid for 300 seconds) to display the image.
8. Cleanup later removes expired image objects and message rows.

### 4.5 Leave a room

1. Member clicks **Leave**.
2. Client deletes their membership row for the current room.
3. UI clears room/message state and returns to the landing screen.
4. RLS no longer authorizes that user to read or send messages in that room.

---

## 5. User interface specification

### Landing / join screen
Contains the RoomBridge brand, a short privacy/retention explanation, username input, room name input, password input, **Join room** and **Create a new room** buttons, validation feedback and a no-account-required note.

Buttons remain disabled until username and room name are non-empty and password length is at least eight characters.

### Chat screen
Contains the brand, room name and private-room status, Leave button, 72-hour retention notice, message history, sender labels, timestamps, image previews, typing indicator, emoji picker, photo attachment control, message input, Send button and photo-size hint.

### Message presentation
- Current user's messages are visually distinguished.
- Other messages show the sender username.
- Timestamps use browser local time.
- Chat scrolls toward the newest message when messages change.
- Image links use short-lived signed URLs.

### Emoji behavior
The starter includes a small fixed emoji palette. Selecting an emoji appends it to the current draft. This is not a searchable full emoji catalog.

---

## 6. Technical architecture

### Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Web framework | Next.js 15 | App routing, server routes |
| UI | React 19 | Join and chat interface |
| Language | TypeScript | Type safety |
| Styling | CSS | Responsive UI |
| Icons | Lucide React | Interface icons |
| Authentication | Supabase Auth | Anonymous browser identity |
| Database | Supabase PostgreSQL | Rooms, memberships, messages |
| Authorization | PostgreSQL RLS | Room-level data access |
| Message realtime | Supabase Realtime Postgres Changes | Live message delivery |
| Typing | Supabase Realtime Broadcast | Ephemeral typing events |
| Photos | Supabase Storage | Private image objects |
| Password hashing | bcryptjs | Room password hashing/verification |
| Cleanup | Supabase Edge Function | Expired photo/message deletion |
| Hosting option | Vercel | Next.js hosting |

### High-level architecture

```text
Browser A (anonymous session)       Browser B (anonymous session)
             \                         /
                      Next.js app
               /                     \
       Server room APIs          Supabase browser client
       create / join             /        |          \
                              Postgres  Realtime   Storage
                                 \        |          /
                                  Supabase project
                         Auth + PostgreSQL + RLS
                         Realtime + private Storage

                Scheduled cleanup Edge Function
                    delete expired photo objects
                    then delete expired message rows
```

### Trust boundaries

**Browser (untrusted):**
- Holds the anonymous user's access token.
- Uses the publishable/anon key.
- Access is constrained by RLS and Storage policies.
- Must never receive the service-role key.

**Next.js server routes:**
- Handle room creation and joining.
- Use the service-role key to access protected room records.
- Hash and verify room passwords.
- Validate the user's access token on join.
- Need rate limiting before public launch.

**Supabase:**
- Enforces RLS for browser data access.
- Stores rooms, memberships, messages and photos.
- Delivers Realtime changes/events to authorized members.

**Cleanup Edge Function:**
- Uses server-side service credentials.
- Requires a separate cleanup bearer secret.
- Removes expired image objects before message rows.

---

## 7. PostgreSQL data model

The source of truth is `supabase/schema.sql`. Apply it in the Supabase SQL Editor for a new project.

### Entity relationship

```text
rooms
  id (PK)
  |
  +----< room_members
  |        room_id (FK)
  |        user_id
  |        username
  |
  +----< messages
           room_id (FK)
           user_id
           username
           content
           image_path
           created_at
```

### `public.rooms`

| Column | Type | Rules | Purpose |
|---|---|---|---|
| id | uuid | Primary key, generated | Internal room ID |
| name | text | Unique, 3–40 chars | User-entered room name |
| password_hash | text | Not null | bcrypt password hash |
| created_at | timestamptz | Default now() | Creation time |

Room password hashes must never be exposed to browser queries. Creation and password verification happen in server routes.

### `public.room_members`

| Column | Type | Rules | Purpose |
|---|---|---|---|
| room_id | uuid | FK to rooms, part of PK | Joined room |
| user_id | uuid | Part of composite PK | Supabase Auth user ID |
| username | text | 1–24 chars | Display name |
| joined_at | timestamptz | Default now() | Membership timestamp |

Composite primary key `(room_id, user_id)` prevents duplicate membership for the same user in a room. Joining again updates the username through an upsert.

### `public.messages`

| Column | Type | Rules | Purpose |
|---|---|---|---|
| id | uuid | Primary key, generated | Message ID |
| room_id | uuid | FK to rooms | Target room |
| user_id | uuid | Not null | Sender Auth user ID |
| username | text | 1–24 chars | Sender display name snapshot |
| content | text | Nullable, max 4,000 chars | Text body |
| image_path | text | Nullable | Private Storage object path |
| created_at | timestamptz | Default now() | Message timestamp |

A check constraint requires non-empty text or an image path.

### Indexes
- `messages_room_created_idx`: supports room history ordered by creation time.
- `messages_expiry_idx`: supports finding expired messages.

### Retention cutoff

```sql
now() - interval '72 hours'
```

Rows older than the cutoff are expired. The Edge Function first collects their non-null image paths and deletes those objects from Storage, then deletes the expired message rows.

### SQL-only cleanup alternative

The schema also defines `public.delete_expired_chat_messages()`. It deletes message rows only and does not delete Storage objects. **Do not schedule it alongside the Edge Function cleanup**, because it could remove message references before the Edge Function collects image paths.

---

## 8. RLS, Storage and Realtime authorization

RLS is enabled on `rooms`, `room_members` and `messages`.

### Rooms
There are no direct browser policies for `rooms`. Server-side privileged code creates rooms and looks up password hashes.

### Memberships
- A user can select their own membership rows.
- A user can delete their own membership rows to leave a room.
- Server-side join logic upserts membership after verifying token and room password.

### Messages
A user can read a message only if a membership row exists for that message's room and the current `auth.uid()`.

A user can insert a message only if:
- `messages.user_id = auth.uid()`.
- The user is a member of the target room.
- The inserted username matches the membership username.

There is no client update policy for editing messages and no client delete policy for deleting messages.

### Storage
The `chat-images` bucket is private.

- Upload policy checks that the first object-path folder is the room UUID and uploader is a member.
- Read policy checks membership for the room encoded in the first folder.
- Delete policy allows an owner to delete their own object.
- Cleanup uses the service-role client to remove expired objects.

### Realtime
Private topic format:

```text
room:<room-uuid>
```

Policies on `realtime.messages` permit select/insert only if the authenticated user has a membership row for the room in the topic. Client subscribes to message INSERT events and Broadcast events named `typing`.

---

## 9. API specification

### `POST /api/rooms/create`

Request:

```json
{
  "name": "TestXyz",
  "password": "a-long-room-password"
}
```

Success:

```json
{
  "room": {
    "id": "room-uuid",
    "name": "TestXyz"
  }
}
```

Behavior:
1. Validate room name against letters/numbers/underscore/hyphen, length 3–40.
2. Validate password string length 8–72.
3. Hash with bcrypt cost 12.
4. Insert room.
5. Reject duplicate name.

Current route does not require an Authorization bearer token. Add abuse protection/rate limiting before public deployment.

### `POST /api/rooms/join`

Headers:

```http
Authorization: Bearer <supabase-access-token>
Content-Type: application/json
```

Request:

```json
{
  "name": "TestXyz",
  "password": "a-long-room-password",
  "username": "Alex"
}
```

Success:

```json
{
  "room": {
    "id": "room-uuid",
    "name": "TestXyz"
  },
  "username": "Alex"
}
```

Behavior:
1. Extract bearer token.
2. Validate token using Supabase Auth `getUser(token)`.
3. Validate username and inputs.
4. Look up exact room name.
5. Compare password with bcrypt hash.
6. Upsert membership using `(room_id, user_id)`.
7. Return room ID/name and accepted username.

Possible errors include missing/invalid session (401), wrong room/password (401), invalid input (400) and membership/database failure (400).

### Browser Supabase operations

| Operation | Resource | Purpose |
|---|---|---|
| Load history | `messages` SELECT | Last 72 hours, up to 300 rows |
| Send message | `messages` INSERT | Persist text and/or image path |
| Subscribe | Realtime Postgres Changes | Receive new messages |
| Typing | Private Realtime Broadcast | Send temporary typing state |
| Upload | `chat-images` Storage | Store image object |
| Display | Storage signed URL | Five-minute display URL |
| Leave | `room_members` DELETE | Remove own membership |

---

## 10. Realtime behavior

### Message delivery
Each joined client subscribes to the private room channel and to INSERT events on `public.messages`, filtered by room ID. When an event arrives, the client appends the row unless its ID is already present, preventing duplicate display.

### Typing indicator
When a user changes the draft:
1. Client broadcasts `typing` with `isTyping: true`.
2. A local timer resets.
3. If no further input occurs for about 1.2 seconds, client broadcasts `isTyping: false`.
4. Sending a message also broadcasts `isTyping: false`.
5. Other clients update the typing label.

Typing events are ephemeral and are not retained as chat messages.

**Known improvement:** the current UI tracks typing names rather than stable user IDs. Two members using the same username can make the indicator ambiguous. Production refinement should key typing state by user ID and expire stale indicators on the receiving side.

### Reconnection
The browser client uses a persistent Supabase session. Network loss, sleep/resume and token-refresh behavior still need explicit testing. The current source does not provide a dedicated connection-status UI.

---

## 11. Photo upload and lifecycle

### Current restrictions
- Allowed bucket MIME types: JPEG, PNG, WebP, GIF and AVIF.
- Maximum size: 5 MB.
- Bucket: `chat-images`.
- Bucket is private.
- Object path begins with the room UUID.
- Client checks `image/*` and size; Storage allow-list is the bucket-side MIME restriction.

### Signed URLs
The client requests a signed URL with a 300-second lifetime. A signed URL is a temporary bearer link; anyone who obtains it may access the image until it expires. Avoid logging or sharing signed URLs.

### Cleanup sequence
The Edge Function:
1. Requires HTTP POST.
2. Checks `Authorization: Bearer <CLEANUP_SECRET>`.
3. Calculates the 72-hour cutoff.
4. Queries expired messages with image paths.
5. Deduplicates paths.
6. Removes Storage objects in batches of up to 100.
7. Deletes expired message rows.
8. Returns deletion counts.

If Storage deletion fails, the function returns before deleting message rows so a later retry can still find the image references.

**Operational caveat:** the current function's `deletedImages` count is the number of unique paths it attempted to remove, not a per-object audit proving physical deletion.

---

## 12. Supabase setup

### Create project
1. Open https://supabase.com/dashboard.
2. Create a project.
3. Choose a strong database password and store it securely.
4. Select a region suitable for users.
5. Wait for provisioning to finish.

### Enable Anonymous Sign-Ins
1. Open Authentication in the Supabase Dashboard.
2. Open Sign In / Providers (labels can change).
3. Enable Anonymous Sign-Ins.
4. Save.

### Apply PostgreSQL schema
1. Open SQL Editor.
2. Create a query.
3. Open `supabase/schema.sql` from the source project.
4. Paste the complete SQL and execute.
5. Confirm `rooms`, `room_members` and `messages` exist.
6. Confirm RLS is enabled on all three.
7. Confirm private `chat-images` bucket exists.
8. Review database, Storage and Realtime policies.

Apply to a new project first. If re-running on a database with data or custom policies, review effects before execution.

### Environment variables
Copy `.env.example` to `.env.local` and fill:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET_KEY
```

A publishable/anon key can be used in the browser when RLS is correct. The service-role/secret key bypasses RLS and must remain server-only.

Never:
- Prefix the service-role key with `NEXT_PUBLIC_`.
- Commit `.env.local`.
- Paste production secrets into public issue trackers or chats.
- Put service-role credentials in browser code or mobile bundles.

### Deploy cleanup Edge Function
Install and authenticate Supabase CLI, link the project, then:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy cleanup-expired
```

Set secrets:

```bash
supabase secrets set CLEANUP_SECRET="GENERATE_A_LONG_RANDOM_SECRET"
supabase secrets set SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY"
```

Ensure `SUPABASE_URL` and service-role credentials are available in the function runtime. Do not expose the cleanup secret to the browser.

### Schedule cleanup
Configure Supabase Cron / Scheduled Functions to invoke the deployed `cleanup-expired` function every 15 minutes using HTTP POST and:

```http
Authorization: Bearer <CLEANUP_SECRET>
```

Use the actual deployed function URL and store the secret securely. Verify the first scheduled run in function logs and test that an expired message and its image object are removed.

Do not schedule the SQL-only cleanup function as well. The Edge Function is the selected cleanup path.

### Local development

macOS/Linux:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. Use a second browser profile or incognito window to simulate another member.

---

## 13. Deployment

### Vercel
1. Push source to a private Git repository.
2. Import repository into Vercel.
3. Select Next.js framework preset.
4. Add the three environment variables.
5. Deploy.
6. Verify landing page.
7. Test room creation and joining from two browser sessions.
8. Confirm privileged key is not present in client bundles or browser responses.

Vercel deployment does not apply SQL or deploy the Edge Function. Those steps are performed separately in Supabase.

### Production checklist
- [ ] Supabase project created in intended region.
- [ ] Anonymous Auth enabled.
- [ ] Schema applied.
- [ ] RLS enabled and policies reviewed.
- [ ] Private image bucket configured with 5 MB limit.
- [ ] Private Realtime channel access configured.
- [ ] Vercel environment variables set.
- [ ] Service-role key is server-only.
- [ ] Edge Function deployed.
- [ ] Cleanup secrets configured.
- [ ] 15-minute cleanup schedule configured and tested.
- [ ] Rate limiting added to create/join endpoints.
- [ ] CAPTCHA/abuse protection evaluated.
- [ ] Production build and lint pass.
- [ ] Two-browser realtime test passes.
- [ ] Message and image expiry test passes.
- [ ] Privacy notice and retention disclosure published.

---

## 14. Security and privacy

### Passwords
- Store bcrypt hashes, never plaintext passwords.
- Verify passwords on the server.
- Never return `password_hash` in API responses.
- Keep password length within the current 8–72 character limit.
- Rate-limit incorrect password attempts.

### Anonymous identity
Anonymous Auth avoids collecting email addresses but does not make users untraceable. Supabase still issues a user ID and session token. Anonymous sessions can be lost when browser storage is cleared or a different device is used.

### Service-role key
The service-role key bypasses RLS. Treat it as a highly privileged server secret.

### Shared password model
Anyone who knows both room name and password can join. There are no invitations, one-time codes, member approval or room-owner roles in the current implementation.

### Not end-to-end encrypted
TLS protects network transport and Supabase access controls protect database/Storage operations. However, messages and photos are not encrypted end-to-end between participants. The service operator and sufficiently privileged infrastructure administrators may access content while retained.

Do not market this version as E2EE, zero-knowledge or impossible for the server operator to read.

### Retention is not universal erasure
Application cleanup removes message rows and Storage objects after the retention cutoff. It does not prove deletion from provider backups/PITR, infrastructure logs, browser memory/cache, screenshots, downloads, recipients' saved copies or device backups. Privacy disclosures must accurately describe provider retention.

### Public-launch abuse controls required
The starter has no application-level rate limiting. Add:
- Room creation rate limits.
- Join/password verification rate limits.
- CAPTCHA or equivalent protection for anonymous sign-in where appropriate.
- Request body size limits.
- Abuse monitoring with privacy-conscious retention.
- Alerts for repeated failures and unusual upload volume.

---

## 15. Known gaps and implementation risks

| Area | Current baseline | Improvement before production |
|---|---|---|
| Build verification | Not independently verified in this delivery | Run install, lint, typecheck and production build |
| Automated tests | No test suite included | Add unit, API, RLS and browser integration tests |
| Rate limiting | Not implemented | Protect create/join and anonymous auth |
| Create endpoint | Does not require user token | Consider requiring valid anonymous session |
| Room capacity | Multiple members allowed | Decide whether room is two-person or group |
| Room cleanup | Empty rooms remain | Define room expiry/orphan cleanup |
| Typing state | Display keyed by username | Key by user ID; expire stale state on receiver |
| Realtime reconnect | Basic subscription lifecycle | Add connection status and recovery |
| History | Latest 300 messages only | Add pagination if needed |
| Image validation | Client checks image/5 MB; bucket MIME allow-list | Validate file signatures server-side if required |
| Cleanup | Edge Function is provided | Monitor failures and retry/alert |
| Cleanup schedule | Must be configured by operator | Verify actual schedule execution |
| Signed URLs | Five-minute expiry | Add refresh behavior for long-open views |
| Moderation | Not included | Add reporting/blocking if public |
| Username collision | Allowed | Use user IDs internally for identity |
| E2EE | Not included | Requires separate cryptographic design |

### Two-person-only room decision
The current database permits multiple members per room. If exactly two participants are required, implement a transactional server-side join operation that locks the room row, checks current membership count and rejects a third participant. A client-side count check alone is unsafe because concurrent joins can race.

### Retention timing
The cleanup job runs every 15 minutes. With successful scheduling, deletion is normally between 72 hours and 72 hours 15 minutes after creation. Failed runs can extend this period. Monitor and alert on failures.

---

## 16. Testing plan and acceptance criteria

### Functional tests

| Test | Steps | Expected result |
|---|---|---|
| Create room | Submit unique valid name/password | Room created; creator joins |
| Duplicate room | Create same name again | Duplicate-name error |
| Join valid room | Exact name and password | User enters room |
| Wrong password | Correct name, wrong password | Join denied |
| Unknown room | Non-existent name | Join denied |
| Invalid username | Empty or too long | Validation error |
| Same-room chat | Two browsers send text | Both receive message |
| Room isolation | User in another room queries messages | Other room messages inaccessible |
| Emoji | Insert emoji and send | Emoji persists |
| Photo | Upload allowed image under 5 MB | Private image displays |
| Oversized photo | Upload over 5 MB | Rejected |
| Unsupported MIME | Upload disallowed type | Storage rejects |
| Typing | Type in browser A | Browser B shows indicator |
| Stop typing | Stop for 1.2 seconds | Indicator clears |
| Leave | Leave and attempt access | Membership removed; RLS denies |
| Message expiry | Insert old test message and run cleanup | Message row deleted |
| Photo expiry | Expired message references image | Image removed before row |

### Security tests
- User without membership cannot select messages.
- Member of room A cannot read room B.
- User cannot insert message using another user's ID.
- User cannot insert a username different from membership username.
- Non-member cannot upload/read room photos.
- Client cannot read `rooms.password_hash`.
- Missing/invalid join token is rejected.
- Repeated wrong passwords are throttled after rate limiting is added.
- Service-role and cleanup secrets never appear in client assets.

### Release acceptance
Do not declare production-ready until:
1. Two independent sessions join the same room.
2. Wrong password cannot join.
3. Messages arrive without manual refresh.
4. Typing indicator appears and clears correctly.
5. Photos upload/display and obey access policies.
6. Other-room members cannot access messages or images.
7. Scheduled cleanup removes expired rows and objects.
8. Lint, typecheck, tests and production build pass.
9. No privileged secret is exposed to the browser.
10. Rate limiting and abuse protection are active.

---

## 17. Source project structure

```text
roombridge/
├── app/
│   ├── api/
│   │   └── rooms/
│   │       ├── create/route.ts
│   │       └── join/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── supabase-admin.ts
│   └── supabase-browser.ts
├── supabase/
│   ├── functions/
│   │   └── cleanup-expired/index.ts
│   ├── config.toml
│   └── schema.sql
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

### Key files
- `app/page.tsx`: landing/join/create UI, chat, message subscription, typing, emoji and photo upload.
- `app/api/rooms/create/route.ts`: validates room creation and stores bcrypt hash.
- `app/api/rooms/join/route.ts`: validates Supabase token and room password, then upserts membership.
- `lib/supabase-browser.ts`: browser Supabase client using publishable/anon key.
- `lib/supabase-admin.ts`: privileged server-side Supabase client.
- `supabase/schema.sql`: PostgreSQL tables, indexes, RLS, Storage and Realtime policies, SQL cleanup alternative.
- `supabase/functions/cleanup-expired/index.ts`: cleanup implementation.
- `.env.example`: environment variable names.

---

## 18. Development roadmap

### Phase 1 — Verify starter
- Install dependencies.
- Run lint and production build.
- Resolve compile/runtime errors.
- Apply SQL to a fresh Supabase project.
- Test create/join/chat from two browsers.

### Phase 2 — Production hardening
- Add rate limiting and abuse protection.
- Add automated API, RLS and browser tests.
- Add robust Realtime reconnect handling.
- Key typing state by user ID and expire stale state.
- Add cleanup monitoring and failure alerts.
- Validate image content and upload limits consistently.

### Phase 3 — Product improvements
- Message pagination.
- Room member list and presence.
- Two-person-only capacity if required.
- Room owner controls and room deletion.
- Message reporting/deletion.
- Optional invite links or one-time join codes.
- PWA installability and push notifications if needed.

### Phase 4 — Optional advanced privacy
If E2EE is required, design it separately:
- Define identity and key establishment.
- Define multi-device and lost-key behavior.
- Encrypt message payloads and photos on clients before upload.
- Prevent server-side plaintext access.
- Define metadata exposure and key rotation.
- Obtain independent cryptographic/security review.

Do not bolt on client encryption without a reviewed key-management design.

---

## 19. Operational runbook

### Routine checks
- Review Vercel deployment status and runtime logs.
- Review Supabase Edge Function logs.
- Confirm cleanup executes every 15 minutes.
- Investigate repeated join failures and unusual traffic.
- Monitor database and Storage usage.
- Ensure secrets are not committed or exposed.

### Messages not updating
1. Confirm both browsers are online.
2. Confirm both users joined the same room ID.
3. Check Supabase Realtime status.
4. Check private-channel policies on `realtime.messages`.
5. Inspect browser console and Realtime subscription errors.
6. Confirm message row exists in PostgreSQL.
7. Verify membership rows for both users.

### Image upload fails
1. Confirm private `chat-images` bucket exists.
2. Confirm image is at most 5 MB.
3. Confirm MIME type is allowed.
4. Confirm user's membership row exists.
5. Review Storage RLS errors.
6. Confirm path begins with correct room UUID.

### Cleanup fails
1. Inspect Edge Function logs.
2. Verify cleanup bearer secret matches scheduler.
3. Verify `SUPABASE_URL` and service-role secret exist in function runtime.
4. Check Storage deletion errors.
5. Retry after correcting the cause.
6. Verify expired rows and image objects are gone.

---

## 20. Product decisions to confirm

1. **Room capacity:** exactly two participants, or any number?
2. **Room lifecycle:** should an empty room remain joinable indefinitely or expire after inactivity?
3. **Room deletion:** should creator be able to close a room permanently?
4. **Username rules:** can two people in one room use the same username?
5. **Photo rules:** support animated GIFs? Compress images on client?
6. **Retention semantics:** scheduled deletion window (current behavior) or stricter deletion target?
7. **Privacy promise:** is private access control sufficient, or is true E2EE required?

---

## 21. Implementation status and release decision

This document describes the source archive's current implementation and the steps required to operate it. It is **not** evidence that a Supabase project has already been provisioned, SQL applied to a live database, cleanup scheduled, or production build passed.

**Current baseline:** Next.js 15 + React 19 + TypeScript + Supabase Auth + PostgreSQL + RLS + Realtime + private Storage + bcrypt room-password verification + 72-hour cleanup Edge Function.

**Release decision:** Treat as a development starter until the acceptance criteria in Section 16 have been demonstrated in the target Supabase project and deployment environment.
