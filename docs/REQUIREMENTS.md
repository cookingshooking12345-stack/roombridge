# Requirements — RoomBridge

## Source specifications

- `RoomBridge_Functional_Document.md` — core chat application
- `RoomBridge_Dismissible_Ad_Banner_Specification.md` — ad banner feature

## Dismissible Ad Banner — functional requirements

| ID | Requirement | Priority |
|---|---|---|
| ADB-01 | Banner appears at bottom of chat, immediately above message composer | Must |
| ADB-02 | Composer, text entry, emoji/photo controls, send action remain usable while banner visible | Must |
| ADB-03 | Clicking banner main area opens configured destination URL | Must |
| ADB-04 | Clicking close control dismisses banner without opening destination | Must |
| ADB-05 | Dismissal does not clear drafts, interrupt realtime messages, or modify chat history | Must |
| ADB-06 | Chat message list not obscured by banner or composer | Must |
| ADB-07 | Layout works on desktop, tablet, narrow mobile (portrait + landscape) | Must |
| ADB-08 | Layout remains correct when mobile keyboard opens/closes | Must |
| ADB-09 | Keyboard navigation, focus visibility, accessible names, contrast verified | Must |
| ADB-10 | No banner or empty gap when no active ad configured | Must |
| ADB-11 | Ad content cannot execute scripts or access private chat data | Must |
| ADB-12 | Banner data-driven (id, label, title, description?, imageUrl?, altText?, destinationUrl, isActive) | Must |
| ADB-13 | Close button accessible name (e.g. "Dismiss advertisement") | Should |
| ADB-14 | External links open in new tab with `rel="noopener noreferrer"` | Should |
| ADB-15 | Close control independent from banner click (no propagation) | Should |

## Dismissible Ad Banner — non-functional requirements

| ID | Requirement |
|---|---|
| ADB-NF-01 | Component isolated from chat-message handling |
| ADB-NF-02 | No room passwords, messages, photos, usernames exposed to advertiser |
| ADB-NF-03 | Destination URLs validated/allowlisted; no empty/malformed/untrusted destinations |
| ADB-NF-04 | No ad-provided HTML/script injection; escaped content only |
| ADB-NF-05 | Dismissal persists for current chat session (initial behavior) |
| ADB-NF-06 | Dismissal reclaims layout space so chat area uses available height |

## Acceptance criteria (from specification Section 8)

See `RoomBridge_Dismissible_Ad_Banner_Specification.md` Section 8 for the full acceptance criteria list.
