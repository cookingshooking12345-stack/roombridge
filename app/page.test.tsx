import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getSession, from, channel } = vi.hoisted(() => ({
  getSession: vi.fn(),
  from: vi.fn(),
  channel: vi.fn(),
}));

vi.mock('@/lib/supabase-browser', () => ({
  supabase: {
    auth: { getSession, signInAnonymously: vi.fn(async () => ({ data: { session: null } })) },
    from: (...args: unknown[]) => from(...args),
    channel: (...args: unknown[]) => channel(...args),
    removeChannel: vi.fn(),
    storage: { from: vi.fn() },
  },
}));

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

import Home from '@/app/page';

describe('chat screen', () => {
  afterEach(() => {
    cleanup();
    if(typeof window!=='undefined'){localStorage.clear();}
  });
  beforeEach(() => {
    if(typeof window!=='undefined'){localStorage.clear();}
    Element.prototype.scrollIntoView = vi.fn();
    getSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' }, access_token: 'tok' } } });
    channel.mockReturnValue({ on: vi.fn().mockReturnThis(), subscribe: vi.fn(), send: vi.fn() });
    from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: null, error: { message: 'column missing' } })),
      limit: vi.fn(async () => ({ data: [{ id: 'm1', room_id: 'room-1', user_id: 'user-2', username: 'Sam', content: 'hello from sam', image_path: null, created_at: new Date().toISOString() }] })),
    });
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (String(url).endsWith('/api/rooms/join') && init?.method === 'POST') {
        return new Response(JSON.stringify({ room: { id: 'room-1', name: 'TestXyz' }, username: 'Alex' }), { status: 200 });
      }
      return new Response(JSON.stringify({ error: 'not this test' }), { status: 500 });
    }));
  });

  async function openRoom() {
    render(<Home />);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    fireEvent.change(screen.getByLabelText('YOUR USERNAME'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('ROOM NAME'), { target: { value: 'TestXyz' } });
    fireEvent.change(screen.getByLabelText('ROOM PASSWORD'), { target: { value: 'password1' } });
    fireEvent.click(screen.getAllByRole('button', { name: /Join room/ })[0]);
  }

  it('keeps the draft and the loaded message when the banner is dismissed', async () => {
    await openRoom();

    expect(await screen.findByRole('heading', { name: 'TestXyz' })).toBeInTheDocument();
    expect(await screen.findByText('hello from sam')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sponsored/ })).toBeInTheDocument();
    const draft = screen.getByLabelText('Message');
    fireEvent.change(draft, { target: { value: 'still typing' } });
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss advertisement' }));

    expect(screen.queryByRole('link', { name: /Sponsored/ })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toHaveValue('still typing');
    expect(screen.getByText('hello from sam')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
  });

  it('shows last activity for an offline avatar even when the activity column is missing', async () => {
    await openRoom();
    expect(await screen.findByText('hello from sam')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Offline'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Active less than a minute ago');
    expect(screen.queryByText('Online now')).not.toBeInTheDocument();
  });

  it('shows Reply on your own original message', async () => {
    from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: null, error: { message: 'column missing' } })),
      limit: vi.fn(async () => ({ data: [{ id: 'mine', room_id: 'room-1', user_id: 'user-1', username: 'Alex', content: 'my note', image_path: null, created_at: new Date().toISOString() }] })),
    });
    await openRoom();
    fireEvent.click(await screen.findByText('my note'));
    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit message' })).toBeInTheDocument();
  });

  it('shows Reply when another person\'s message is selected', async () => {
    await openRoom();
    fireEvent.click(await screen.findByText('hello from sam'));
    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument();
  });

  it('does not offer Reply on a message that is already a reply', async () => {
    from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: null, error: { message: 'column missing' } })),
      limit: vi.fn(async () => ({ data: [{ id: 'm1', room_id: 'room-1', user_id: 'user-2', username: 'Sam', content: 'hello from sam', image_path: null, created_at: new Date().toISOString(), reply_to_id: 'older' }] })),
    });
    await openRoom();
    fireEvent.click(await screen.findByText('hello from sam'));
    expect(screen.queryByRole('button', { name: 'Reply' })).not.toBeInTheDocument();
  });

  it('keeps a normal send free of reply columns and keeps the draft if a reply cannot be stored', async () => {
    const insert = vi.fn((row: { reply_to_id?: string; content?: string }) => ({
      select: vi.fn(async () => row.reply_to_id
        ? { data: null, error: { message: 'column reply_to_id does not exist' } }
        : { data: [{ id: 'm2', room_id: 'room-1', user_id: 'user-1', username: 'Alex', content: row.content, image_path: null, created_at: new Date().toISOString(), edited_at: null }], error: null }),
    }));
    from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: null, error: { message: 'column missing' } })),
      insert,
      limit: vi.fn(async () => ({ data: [{ id: 'm1', room_id: 'room-1', user_id: 'user-2', username: 'Sam', content: 'hello from sam', image_path: null, created_at: new Date().toISOString() }] })),
    });
    await openRoom();
    expect(await screen.findByRole('heading', { name: 'TestXyz' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'plain hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('plain hello')).toBeInTheDocument();
    expect(insert).toHaveBeenCalledWith(expect.not.objectContaining({ reply_to_id: expect.anything() }));
    fireEvent.click(screen.getByText('hello from sam'));
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'quoted' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect((await screen.findAllByText(/Reply was not sent/)).length).toBeGreaterThan(0);
    expect(screen.getByLabelText('Message')).toHaveValue('quoted');
    expect(screen.getByText('Replying to Sam')).toBeInTheDocument();
  });

  it('sends a reply with the original id and shows the frozen quote', async () => {
    const insert = vi.fn(async () => ({
      data: [{ id: 'm2', room_id: 'room-1', user_id: 'user-1', username: 'Alex', content: 'got it', image_path: null, created_at: new Date().toISOString(), edited_at: null, reply_to_id: 'm1', reply_username: 'Sam', reply_excerpt: 'hello from sam' }],
      error: null,
    }));
    from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({ data: null, error: { message: 'column missing' } })),
      insert: vi.fn(() => ({ select: insert })),
      limit: vi.fn(async () => ({ data: [{ id: 'm1', room_id: 'room-1', user_id: 'user-2', username: 'Sam', content: 'hello from sam', image_path: null, created_at: new Date().toISOString() }] })),
    });
    await openRoom();
    fireEvent.click(await screen.findByText('hello from sam'));
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(screen.getByText('Replying to Sam')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'got it' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('got it')).toBeInTheDocument();
    expect(screen.getByText('hello from sam', { selector: '.reply-quote span' })).toBeInTheDocument();
    expect(insert).toHaveBeenCalled();
    expect(from.mock.results.at(-1)?.value.insert).toHaveBeenCalledWith(expect.objectContaining({ reply_to_id: 'm1', content: 'got it' }));
  });

  it('stays on the join screen when join is rejected', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'Room not found or password is incorrect.' }), { status: 401 })));
    await openRoom();
    expect((await screen.findAllByText('Room not found or password is incorrect.')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('heading', { name: 'TestXyz' })).not.toBeInTheDocument();
  });
});
