export type Ad = {
  id: string;
  label: string;
  title: string;
  description?: string;
  imageUrl?: string;
  altText?: string;
  destinationUrl: string;
  isActive: boolean;
};

/** https only, no credentials. Operator-configured ads; never built from chat text. */
export function safeHttpsUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function canShowAd(ad: Ad | null, dismissed: boolean, tight: boolean): boolean {
  if (!ad || !ad.isActive || dismissed || tight) return false;
  return safeHttpsUrl(ad.destinationUrl) !== null;
}
