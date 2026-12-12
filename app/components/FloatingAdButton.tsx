'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ad } from '@/lib/ads';
import { safeHttpsUrl } from '@/lib/ad-policy';

export function FloatingAdButton({ showAds }: { showAds: boolean }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 20, y: 20 });
  const [positioned, setPositioned] = useState(false);
  const [opening, setOpening] = useState(false);
  const isDragging = useRef(false);
  const startRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const adUrlRef = useRef<string>(safeHttpsUrl(ad?.destinationUrl) ?? '');

  const openAd = useCallback(() => {
    if (opening) return;
    setOpening(true);
    const timer = setTimeout(() => {
      if (adUrlRef.current) {
        window.open(adUrlRef.current, '_blank', 'noopener,noreferrer');
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [opening]);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    isDragging.current = true;
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: rect.left,
      posY: rect.top,
    };
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    let nx = startRef.current.posX + dx;
    let ny = startRef.current.posY + dy;
    const btn = btnRef.current;
    if (!btn) return;
    const bw = btn.offsetWidth;
    const bh = btn.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    nx = Math.max(0, Math.min(nx, vw - bw));
    ny = Math.max(0, Math.min(ny, vh - bh));
    setPos({ x: nx, y: ny });
  };

  const onPointerUp = () => {
    isDragging.current = false;
  };

  // Default position: just above the send button
  useEffect(() => {
    if (positioned) return;
    const sendBtn = document.querySelector('button.send');
    if (sendBtn) {
      const rect = sendBtn.getBoundingClientRect();
      setPos({ x: rect.left + rect.width / 2 - 18, y: rect.top - 42 });
      setPositioned(true);
    }
  }, [positioned]);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  if (!showAds) return null;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="floating-ad-btn"
        aria-label="Support us with an ad"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
          openAd();
        }}
        onPointerDown={onPointerDown}
        style={{ left: pos.x, top: pos.y }}
      >
        ⓘ
      </button>
      {open && (
        <div className="ad-flyout-backdrop" onClick={() => setOpen(false)}>
          <div className="ad-flyout" role="dialog" aria-modal="true" aria-label="Support us" onClick={(e) => e.stopPropagation()}>
            <span>Watch an ad to support Us! Thank you.</span>
            <button type="button" className="ad-flyout-close" aria-label="Close" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
