# RoomBridge

Dismissible Advertisement Banner — Functional & UI Specification

| **Feature** | Bottom-of-chat advertisement banner |
|---|---|
| **Placement** | Fixed at the bottom of the chat screen, immediately above the message input/composer |
| **Primary actions** | Open advertisement destination; dismiss banner |
| **Document status** | Implementation-ready requirements; not evidence of implementation |

## 1. Objective

Add a compact, dismissible advertisement banner to the RoomBridge chat interface. The banner must remain visually attached to the bottom chat controls and appear immediately above the message input/composer. It must not cover messages, the composer, the send button, or the mobile keyboard.

## 2. Placement and layout

• Position the banner at the bottom edge of the chat content area, directly above the composer/input row.

• Keep the composer below the banner and fully usable at all times.

• Use a layout-aware sticky/fixed bottom region rather than an overlay that obscures chat content. If fixed positioning is required, reserve equivalent space in the scrollable message area.

• Respect device safe-area insets on phones (including the bottom home-indicator area).

• On narrow screens, reflow content without horizontal scrolling; keep the close control reachable.

• The banner must not cause the latest message or composer to become hidden when it appears or disappears.

### Suggested visual structure

\[ Ad label \] \[ image / brand mark \] \[ short title + optional description \] \[ close × \] The main banner surface is clickable. The close control is a separate action.

Use a restrained, modern card treatment: clear separation from the chat background, subtle border/shadow, readable text, adequate contrast, and a small “Ad” or “Sponsored” disclosure. Avoid making the close icon look like the primary call to action.

## 3. User interactions

### 3.1 Open advertisement

• Clicking/tapping the banner’s main content opens its configured destination URL.

• Open external destinations in a new browsing context where supported, using a safe link policy equivalent to target\="\_blank" with rel\="noopener noreferrer".

• The close control must not trigger the advertisement click handler (stop event propagation or use independent sibling controls).

• Do not navigate to an empty, malformed, or untrusted destination. Validate/allowlist destinations according to the product’s ad configuration policy.

### 3.2 Dismiss banner

• The close (×) control hides the banner immediately without navigating.

• Dismissal must not interrupt the current chat session, clear the draft message, or alter message history.

• Define dismissal persistence explicitly. Recommended initial behavior: keep it dismissed for the current chat view/session; a later product decision may persist dismissal across sessions or for a defined campaign period.

• If the banner is dismissed, reclaim its layout space so the chat area can use the available height.

## 4. Responsive and accessibility requirements

• Desktop: display the banner at a comfortable constrained width aligned with the chat composer; do not stretch ad content awkwardly across very wide screens.

• Mobile: stack or compact the image and text as needed; preserve a sufficiently large close-button touch target (approximately 44 × 44 CSS pixels).

• Keyboard: when the on-screen keyboard opens, keep the composer visible and prevent the banner from covering the input or send action. The banner may be hidden or repositioned if space is constrained.

• Keyboard accessibility: the banner destination and close control must be reachable by Tab and operable with Enter/Space as appropriate.

• Provide an accessible name for the close button (for example, “Dismiss advertisement”) and meaningful alternative text for informative images.

• Use visible focus indicators, sufficient color contrast, and semantic button/link elements.

## 5. Content and configuration

The banner should be data-driven rather than hard-coded into the chat component. Suggested fields:

| Field | Purpose |
|---|---|
| id | Unique advertisement/campaign identifier |
| label | Disclosure text, e.g. “Ad” or “Sponsored” |
| title | Short headline |
| description | Optional supporting text |
| imageUrl | Optional logo or creative image URL |
| destinationUrl | Validated click-through destination |
| altText | Accessible description for the image |
| isActive | Whether the advertisement should be displayed |

If no active advertisement is configured, render no banner and leave no empty reserved gap.

## 6. Privacy, security, and chat isolation

• Advertisement rendering and click handling must be isolated from chat-message handling.

• Do not expose room passwords, private messages, uploaded photos, usernames, or other chat content to an advertiser or ad destination.

• Do not construct destination URLs from untrusted message content.

• Do not inject ad-provided HTML or scripts into the application. Render approved text and image fields as ordinary escaped content.

• If click/impression analytics are added later, document what is collected, obtain any required consent, and avoid collecting message contents or sensitive room data.

## 7. Suggested component contract

AdBanner

Props: ad, onDismiss, onOpen (optional analytics callback)

ad: { id, label, title, description?, imageUrl?, altText?, destinationUrl, isActive } Responsibilities: render approved creative, expose accessible close control, open validated destination, and report dismissal. It should not own chat state or modify messages.

Integrate the component in the chat screen’s bottom layout, immediately before the composer. Keep ad selection/configuration outside the presentational component so the banner can later be connected to an admin panel or ad service.

## 8. Acceptance criteria

■ The banner appears at the bottom of the chat screen, immediately above the message composer.

■ The composer, text entry, emoji/photo controls, and send action remain usable while the banner is visible.

■ Clicking the banner’s main area opens the configured destination.

■ Clicking the close control dismisses the banner and does not open the destination.

■ The banner’s dismissal does not clear drafts, interrupt realtime messages, or modify chat history.

■ The chat message list does not become obscured by the banner or composer.

■ The layout works on desktop, tablet, and narrow mobile viewports.

■ The layout remains correct when the mobile keyboard opens and closes.

■ Keyboard navigation, focus visibility, accessible names, and contrast are verified.

■ No banner or empty gap is shown when there is no active ad.

■ Ad content cannot execute arbitrary scripts or access private chat data.

## 9. Testing checklist

• Test banner visible, dismissed, and no-active-ad states.

• Test banner click, close click, malformed URL, and external-link safety.

• Test desktop widths and mobile widths in portrait and landscape.

• Test with the mobile keyboard open, including long chat history and a focused draft input.

• Test incoming realtime messages while the banner is visible and while it is dismissed.

• Test keyboard-only navigation and a screen reader’s announcement of the ad disclosure and close control.

• Verify no layout shift or content overlap when the banner appears/disappears.

## 10. Scope boundary

This specification defines the banner UI and its interactions. It does not, by itself, provide an ad network, ad inventory, campaign management, billing, impression measurement, or click analytics. Those require a separate provider or backend. A static/configured promotional banner can be implemented without integrating an ad network.

**Implementation note:** Treat this document as the feature requirement for the RoomBridge codebase. Confirm the project’s actual framework and existing chat layout before choosing the final positioning strategy or component file locations.
