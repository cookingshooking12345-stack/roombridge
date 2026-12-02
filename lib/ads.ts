import type { Ad } from '@/lib/ad-policy';
import { safeHttpsUrl } from '@/lib/ad-policy';

/** Read a single ad from NEXT_PUBLIC_AD_* env vars. Example .env.local entries:
   NEXT_PUBLIC_AD_ID=ad-1 NEXT_PUBLIC_AD_LABEL="Sponsored" NEXT_PUBLIC_AD_TITLE="..."
   NEXT_PUBLIC_AD_DESTINATION_URL=https://... NEXT_PUBLIC_AD_IS_ACTIVE=true
   If NEXT_PUBLIC_AD_DESTINATION_URL is missing or NEXT_PUBLIC_AD_IS_ACTIVE !== 'true', no banner renders.
   NEXT_PUBLIC_AD_IMAGE_URL and NEXT_PUBLIC_AD_ALT_TEXT are optional. No chat data goes here.
*/
export function activeAd(): Ad | null {
  const raw = process.env.NEXT_PUBLIC_AD_DESTINATION_URL;
  if (!raw) return null;
  const destination = safeHttpsUrl(raw);
  if (!destination) return null;
  if (process.env.NEXT_PUBLIC_AD_IS_ACTIVE !== 'true') return null;
  return {
    id: process.env.NEXT_PUBLIC_AD_ID ?? 'env-ad-1',
    label: process.env.NEXT_PUBLIC_AD_LABEL ?? 'Sponsored',
    title: process.env.NEXT_PUBLIC_AD_TITLE ?? 'RoomBridge',
    description: process.env.NEXT_PUBLIC_AD_DESCRIPTION ?? undefined,
    imageUrl: process.env.NEXT_PUBLIC_AD_IMAGE_URL ?? undefined,
    altText: process.env.NEXT_PUBLIC_AD_ALT_TEXT ?? undefined,
    destinationUrl: destination,
    isActive: true,
  };
}

export const ad = activeAd();
