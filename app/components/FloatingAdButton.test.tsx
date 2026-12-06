import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/ads', () => ({
  ad: {
    id: 'test-ad-1',
    label: 'Sponsored',
    title: 'Test Ad',
    description: 'A test advertisement.',
    imageUrl: 'https://example.com/mark.png',
    altText: 'Test mark',
    destinationUrl: 'https://example.com/roombridge',
    isActive: true,
  },
}));

vi.mock('@/lib/supabase-browser', () => ({
  supabase: {
    auth: { getSession: vi.fn(), signInAnonymously: vi.fn() },
    from: vi.fn(),
    channel: vi.fn(),
    removeChannel: vi.fn(),
    storage: { from: vi.fn() },
  },
}));

import { FloatingAdButton } from './FloatingAdButton';

describe('FloatingAdButton', () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.stubGlobal('open', vi.fn());
  });

  it('renders a floating circle button', async () => {
    render(<FloatingAdButton showAds={true} />);
    const btn = screen.getByRole('button', { name: /support us/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass('floating-ad-btn');
  });

  it('does not render when showAds is false', async () => {
    render(<FloatingAdButton showAds={false} />);
    expect(screen.queryByRole('button', { name: /support us/i })).not.toBeInTheDocument();
  });

  it('opens flyout on click with message', async () => {
    render(<FloatingAdButton showAds={true} />);
    const btn = screen.getByRole('button', { name: /support us/i });
    fireEvent.click(btn);
    expect(screen.getByText(/watch an ad to support us/i)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('opens ad in new window after 800ms delay', async () => {
    const openMock = vi.fn();
    vi.stubGlobal('open', openMock);
    render(<FloatingAdButton showAds={true} />);
    const btn = screen.getByRole('button', { name: /support us/i });
    fireEvent.click(btn);
    expect(openMock).not.toHaveBeenCalled();
    await act(async () => { await new Promise(r => setTimeout(r, 850)); });
    expect(openMock).toHaveBeenCalledWith('https://example.com/roombridge', '_blank');
  });

  it('flyout has close button', async () => {
    render(<FloatingAdButton showAds={true} />);
    fireEvent.click(screen.getByRole('button', { name: /support us/i }));
    const closeBtn = screen.getByRole('button', { name: /close/i });
    expect(closeBtn).toBeInTheDocument();
    fireEvent.click(closeBtn);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not open window when showAds is false', async () => {
    const openMock = vi.fn();
    vi.stubGlobal('open', openMock);
    render(<FloatingAdButton showAds={false} />);
    await act(async () => { await new Promise(r => setTimeout(r, 900)); });
    expect(openMock).not.toHaveBeenCalled();
  });
});
