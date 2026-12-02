'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Ad } from '@/lib/ad-policy';
import { canShowAd, safeHttpsUrl } from '@/lib/ad-policy';

function useTightViewport(limit = 520) {
  const [tight, setTight] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const check = () => setTight(vv.height < limit);
    check();
    vv.addEventListener('resize', check);
    return () => vv.removeEventListener('resize', check);
  }, [limit]);
  return tight;
}

export function AdBanner({ ad, dismissed, onDismiss }: { ad: Ad | null; dismissed: boolean; onDismiss: () => void }) {
  const tight = useTightViewport();
  if (!canShowAd(ad, dismissed, tight) || !ad) return null;
  const href = safeHttpsUrl(ad.destinationUrl);
  if (!href) return null;
  const image = safeHttpsUrl(ad.imageUrl);
  return (
    <div className="ad-slot">
      <article className="ad-banner">
        {image ? <img src={image} alt={ad.altText ?? ''} width={48} height={48} referrerPolicy="no-referrer" /> : null}
        <h2>
          <a className="ad-link" href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            <span className="ad-kicker">{ad.label}</span>
            <span className="ad-title">{ad.title}</span>
            {ad.description ? <span className="ad-desc">{ad.description}</span> : null}
          </a>
        </h2>
        <button type="button" className="ad-close" aria-label="Dismiss advertisement" onClick={(event) => { event.preventDefault(); event.stopPropagation(); onDismiss(); }}>
          <X aria-hidden="true" size={16} />
        </button>
      </article>
    </div>
  );
}
