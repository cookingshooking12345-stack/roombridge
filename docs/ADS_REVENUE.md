# Show ads and get paid — operator steps

This is what **you** still have to do. The app does not pay you by itself.

## What the code does today

`lib/ads.ts` shows one static banner above the chat composer. The click goes to `destinationUrl`. Right now that URL is `https://example.com/roombridge`.

That banner is a house promo. **example.com does not pay you.** There is no ad network, no impression counter, no click counter, no invoice, and no payout account in this repo.

The banner will not render a third-party script, iframe, or HTML snippet. `lib/ad-policy.ts` only allows an `https://` link with no username or password in the URL. `http://`, `javascript:`, and empty URLs are dropped and the banner stays hidden.

Do not put room names, passwords, messages, photos, or usernames in the ad URL or image URL. The chat screen must not send those to a sponsor.

## Pick one way to get paid

Use the first option. It matches the code you have. The others need a new build.

| Path | Pays you? | Works with current banner? |
|---|---|---|
| 1. Direct sponsor | Yes, you invoice them | Yes. Change `lib/ads.ts`, deploy. |
| 2. Affiliate link | Yes, if the program approves this placement and pays on sales | Yes, if they give you a normal `https://` link. |
| 3. AdSense / ad network script | Not until someone builds a new integration | No. Do not paste their script tag into the chat page. |

Do not promise advertisers impressions you are not counting. This build does not count them.

## Path 1 — direct sponsor (do this)

### 1. Make yourself payable

1. Decide who gets paid: you, or a company you control.
2. Open the account the sponsor will pay: bank transfer, Stripe, PayPal, or whatever you will put on the invoice.
3. Keep tax records for your country. This file is not tax advice.

### 2. Decide the offer before you sell it

Write these down. Do not invent traffic numbers.

- Placement: one dismissible banner, bottom of the chat, above the composer.
- Who sees it: people who joined a room and have not dismissed it this page session.
- When it hides: no active ad, bad URL, or a short screen (keyboard / short landscape).
- What you will not sell: access to messages, photos, usernames, room passwords, or a script inside the chat.
- Price: a flat fee per week or month. Do not sell “per click” until you have a counter you trust.

### 3. Close one sponsor

1. Name the product and the exact `https://` page the banner should open.
2. Get copy that fits the banner: a short label (`Sponsored` or `Ad`), a short title, an optional one-line description.
3. Optional image: a logo URL that is `https://`, plus alt text. Skip the image if you do not have one.
4. Agree the fee, the dates, and how they pay you.
5. Put that agreement in email or a contract. The app does not store it.

### 4. Turn that sponsor on in the app

Edit `lib/ads.ts`. Replace the example object. Do not add chat data.

```ts
export const activeAd: Ad | null = {
  id: 'sponsor-2026-11-acme',
  label: 'Sponsored',
  title: 'Acme weekly plan',
  description: 'One line they approved.',
  imageUrl: 'https://cdn.example/acme-mark.png',
  altText: 'Acme',
  destinationUrl: 'https://www.acme.example/offer',
  isActive: true,
};
```

Rules the code already enforces:

- `destinationUrl` must be `https://` with no user or password in the URL.
- `imageUrl`, if set, must pass the same check.
- `isActive: false` or `activeAd = null` removes the banner and leaves no empty gap.
- `label` must say `Ad` or `Sponsored`. Do not label a paid placement as a normal chat message.

Then:

1. `npm run dev` and join a room.
2. Confirm the banner sits above the composer, the composer still works, the main area opens their page in a new tab, and the × only dismisses.
3. `npm run build`.
4. Deploy the frontend (Vercel or whatever you already use). The banner is in the Next.js app, not in Supabase SQL.

### 5. Get the money

1. Send an invoice for the agreed fee. Include the dates the banner was set to `isActive: true`.
2. When the campaign ends, set `isActive: false` or replace the object with the next sponsor, then deploy again.
3. A reload shows the banner again after someone dismissed it. Dismissal lasts only for that page session. Tell the sponsor that, so they do not think a dismiss is a permanent opt-out.

### 6. Swap sponsors later

Keep one active object. There is no campaign calendar in the app. You change `lib/ads.ts` and deploy. To stop all ads, set `activeAd` to `null`.

## Path 2 — affiliate link

Only if the program’s rules allow a banner in a private chat app.

1. Apply to the program with the real site URL.
2. Wait until they approve you. An unapproved link will not pay.
3. Copy their `https://` tracking link into `destinationUrl`. Do not append room ids, usernames, or message text.
4. Set `label` to `Sponsored`.
5. Deploy, as in path 1 step 4.
6. They pay on their schedule if a sale qualifies. You do not control that payout. Read their hold period and reversal rules before you spend the money.

If they only give you a script tag, you cannot use it with this banner. Use path 1 or pay for a new integration.

## Path 3 — ad network (not built)

Do not paste AdSense, a GPT tag, or an iframe into `app/page.tsx`. The specification forbids ad HTML and scripts in the chat, and the current component will not run them.

A network needs a separate piece of work:

1. A server route that returns `{ id, label, title, description, imageUrl, altText, destinationUrl, isActive }`.
2. No message, photo, username, or room password in that request or in the click URL.
3. A privacy notice if you add impression or click logs. Log the ad id and time only.
4. Their contract and payout profile, completed on their site.

Until that exists, a network will not show and will not pay.

## Checklist before you call it live

- [ ] Payout account exists.
- [ ] Sponsor or affiliate program has agreed to pay.
- [ ] `destinationUrl` is their real `https://` page, not `example.com`.
- [ ] Label is `Ad` or `Sponsored`.
- [ ] Banner checked in a room: open works, dismiss does not navigate, composer still sends.
- [ ] Deployed build is the one with that `lib/ads.ts`.
- [ ] Invoice sent, or affiliate account shows the placement as approved.

If the first box is unchecked, you can show a banner and still earn nothing.
