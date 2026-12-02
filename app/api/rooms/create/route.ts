import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { admin } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const CREATE_RATE_LIMIT = { limit: 5, windowMs: 60 * 1000 };

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(`create:${ip}`, CREATE_RATE_LIMIT.limit, CREATE_RATE_LIMIT.windowMs);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many room creation attempts. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)) } }
    );
  }

  try {
    const { name, password } = await req.json();
    const roomName = String(name || '').trim();
    if (!/^[a-zA-Z0-9_-]{3,40}$/.test(roomName) || typeof password !== 'string' || password.length < 8 || password.length > 72) return NextResponse.json({ error: 'Room name must be 3–40 letters/numbers/_/-. Password must be 8–72 characters.' }, { status: 400 });
    const password_hash = await bcrypt.hash(password, 12);
    const { data, error } = await admin.from('rooms').insert({ name: roomName, password_hash }).select('id,name').single();
    if (error) return NextResponse.json({ error: error.code === '23505' ? 'That room name already exists. Join it or choose another.' : error.message }, { status: 400 });
    return NextResponse.json({ room: data });
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
}
