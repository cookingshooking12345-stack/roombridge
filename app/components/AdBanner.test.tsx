import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AdBanner } from '@/app/components/AdBanner';
import { canShowAd, safeHttpsUrl, type Ad } from '@/lib/ad-policy';

const ad: Ad = {
  id: 'a1',
  label: 'Sponsored',
  title: 'Short memory',
  description: 'Gone in 72 hours.',
  imageUrl: 'https://example.com/mark.png',
  altText: 'Example mark',
  destinationUrl: 'https://example.com/roombridge',
  isActive: true,
};

describe('safeHttpsUrl', () => {
  it('allows https and rejects empty, malformed, non-https, and credentialed URLs', () => {
    expect(safeHttpsUrl('https://example.com/x')).toBe('https://example.com/x');
    expect(safeHttpsUrl('http://example.com')).toBeNull();
    expect(safeHttpsUrl('javascript:alert(1)')).toBeNull();
    expect(safeHttpsUrl('https://user:pass@example.com/x')).toBeNull();
    expect(safeHttpsUrl('')).toBeNull();
    expect(safeHttpsUrl('not a url')).toBeNull();
  });

  it('hides the banner when inactive, dismissed, tight, or the destination is unsafe', () => {
    expect(canShowAd(ad, false, false)).toBe(true);
    expect(canShowAd({ ...ad, isActive: false }, false, false)).toBe(false);
    expect(canShowAd(ad, true, false)).toBe(false);
    expect(canShowAd(ad, false, true)).toBe(false);
    expect(canShowAd({ ...ad, destinationUrl: 'javascript:alert(1)' }, false, false)).toBe(false);
    expect(canShowAd(null, false, false)).toBe(false);
  });
});

describe('AdBanner', () => {
  it('renders the disclosure, destination, and an independent close control', () => {
    const onDismiss = vi.fn();
    render(<AdBanner ad={ad} dismissed={false} onDismiss={onDismiss} />);
    const link = screen.getByRole('link', { name: /Sponsored/ });
    expect(link).toHaveAttribute('href', 'https://example.com/roombridge');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('img', { name: 'Example mark' })).toBeInTheDocument();
    const close = screen.getByRole('button', { name: 'Dismiss advertisement' });
    expect(close.closest('a')).toBeNull();
    fireEvent.click(close);
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(link).toHaveAttribute('href', 'https://example.com/roombridge');
  });

  it('renders nothing when there is no active ad or the URL is unsafe', () => {
    const { container, rerender } = render(<AdBanner ad={null} dismissed={false} onDismiss={() => {}} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<AdBanner ad={{ ...ad, isActive: false }} dismissed={false} onDismiss={() => {}} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<AdBanner ad={{ ...ad, destinationUrl: 'notaurl', imageUrl: 'javascript:alert(1)' }} dismissed={false} onDismiss={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('does not reserve the banner when it has been dismissed', () => {
    const { container } = render(<AdBanner ad={ad} dismissed onDismiss={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('hides when the visual viewport is too short for the composer', async () => {
    vi.stubGlobal('visualViewport', { height: 320, addEventListener: () => {}, removeEventListener: () => {} });
    const { container } = render(<AdBanner ad={ad} dismissed={false} onDismiss={() => {}} />);
    await waitFor(() => expect(container).toBeEmptyDOMElement());
    vi.unstubAllGlobals();
  });
});
