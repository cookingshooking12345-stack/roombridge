import { beforeEach, describe, expect, it, vi } from 'vitest';

const { from, getUser, hash, compare } = vi.hoisted(() => ({
  from: vi.fn(),
  getUser: vi.fn(),
  hash: vi.fn(async (password: string) => `hashed:${password}`),
  compare: vi.fn(async (password: string, hashed: string) => hashed === `hashed:${password}`),
}));

vi.mock('@/lib/supabase-admin', () => ({
  admin: {
    from: (...args: unknown[]) => from(...args),
    auth: { getUser: (...args: unknown[]) => getUser(...args) },
  },
}));

vi.mock('bcryptjs', () => ({ default: { hash, compare } }));

import { POST as createRoom } from '@/app/api/rooms/create/route';
import { POST as joinRoom } from '@/app/api/rooms/join/route';
import { resetRateLimit } from '@/lib/rate-limit';

function jsonRequest(url: string, body: unknown, headers?: HeadersInit) {
  return new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
}

describe('room routes', () => {
  const insert = vi.fn();
  const select = vi.fn();
  const upsert = vi.fn();

  beforeEach(() => {
    insert.mockReset();
    select.mockReset();
    upsert.mockReset();
    from.mockReset();
    getUser.mockReset();
    hash.mockClear();
    compare.mockClear();
    resetRateLimit();

    const rooms = {
      insert: insert.mockImplementation(() => rooms),
      select: select.mockImplementation(() => rooms),
      eq: vi.fn(() => rooms),
      single: vi.fn(async () => ({ data: { id: 'room-1', name: 'TestXyz' }, error: null })),
      maybeSingle: vi.fn(async () => ({ data: { id: 'room-1', name: 'TestXyz', password_hash: 'hashed:password1' }, error: null })),
    };
    const members = { upsert: upsert.mockResolvedValue({ error: null }) };
    from.mockImplementation((table: string) => (table === 'room_members' ? members : rooms));
    getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
  });

  it('rejects a short password before writing a room', async () => {
    const res = await createRoom(jsonRequest('http://local/api/rooms/create', { name: 'TestXyz', password: 'short' }));
    expect(res.status).toBe(400);
    expect(from).not.toHaveBeenCalled();
    expect(hash).not.toHaveBeenCalled();
  });

  it('rejects a room name outside the allowed pattern', async () => {
    const res = await createRoom(jsonRequest('http://local/api/rooms/create', { name: 'bad name', password: 'password1' }));
    expect(res.status).toBe(400);
    expect(insert).not.toHaveBeenCalled();
  });

  it('stores a hash and does not put the password in the create response', async () => {
    const res = await createRoom(jsonRequest('http://local/api/rooms/create', { name: ' TestXyz ', password: 'password1' }));
    expect(res.status).toBe(200);
    expect(insert).toHaveBeenCalledWith({ name: 'TestXyz', password_hash: 'hashed:password1' });
    expect(select).toHaveBeenCalledWith('id,name');
    const body = await res.json();
    expect(body).toEqual({ room: { id: 'room-1', name: 'TestXyz' } });
    expect(JSON.stringify(body)).not.toContain('password1');
  });

  it('maps a duplicate room name to a join hint', async () => {
    from.mockImplementation(() => ({
      insert: () => ({ select: () => ({ single: async () => ({ data: null, error: { code: '23505', message: 'duplicate' } }) }) }),
    }));
    const res = await createRoom(jsonRequest('http://local/api/rooms/create', { name: 'TestXyz', password: 'password1' }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'That room name already exists. Join it or choose another.' });
  });

  it('rejects join without a session and does not look up the room', async () => {
    const res = await joinRoom(jsonRequest('http://local/api/rooms/join', { name: 'TestXyz', password: 'password1', username: 'Alex' }));
    expect(res.status).toBe(401);
    expect(getUser).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });

  it('rejects an expired session', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: 'expired' } });
    const res = await joinRoom(jsonRequest('http://local/api/rooms/join', { name: 'TestXyz', password: 'password1', username: 'Alex' }, { Authorization: 'Bearer tok' }));
    expect(res.status).toBe(401);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('rejects a username that is not a display name', async () => {
    const res = await joinRoom(jsonRequest('http://local/api/rooms/join', { name: 'TestXyz', password: 'password1', username: '<script>' }, { Authorization: 'Bearer tok' }));
    expect(res.status).toBe(400);
    expect(upsert).not.toHaveBeenCalled();
  });

  it('does not add a member when the password does not match', async () => {
    const res = await joinRoom(jsonRequest('http://local/api/rooms/join', { name: 'TestXyz', password: 'wrong-password', username: 'Alex' }, { Authorization: 'Bearer tok' }));
    expect(res.status).toBe(401);
    expect(compare).toHaveBeenCalledWith('wrong-password', 'hashed:password1');
    expect(upsert).not.toHaveBeenCalled();
  });

  it('joins as the token user and does not return the password hash', async () => {
    const res = await joinRoom(jsonRequest('http://local/api/rooms/join', { name: 'TestXyz', password: 'password1', username: ' Alex ' }, { Authorization: 'Bearer tok' }));
    expect(res.status).toBe(200);
    expect(getUser).toHaveBeenCalledWith('tok');
    expect(upsert).toHaveBeenCalledWith({ room_id: 'room-1', user_id: 'user-1', username: 'Alex' }, { onConflict: 'room_id,user_id' });
    const body = await res.json();
    expect(body).toEqual({ room: { id: 'room-1', name: 'TestXyz' }, username: 'Alex' });
    expect(body.room.password_hash).toBeUndefined();
  });
});
