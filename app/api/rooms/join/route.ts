import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { admin } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const JOIN_RATE_LIMIT = { limit: 10, windowMs: 60 * 1000 };

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const body = await req.json();
  const { name } = body;
  const roomName = String(name || '').trim();
  const rateLimit = checkRateLimit(`join:${ip}:${roomName}`, JOIN_RATE_LIMIT.limit, JOIN_RATE_LIMIT.windowMs);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many join attempts. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)) } }
    );
  }

  try {
    const { name, password, username } = body;
    const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return NextResponse.json({ error: 'Sign-in session missing. Refresh and try again.' }, { status: 401 });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError || !authData.user) return NextResponse.json({ error: 'Your session expired. Refresh and try again.' }, { status: 401 });
    const userId = authData.user.id;
    const roomName = String(name || '').trim(); const displayName = String(username || '').trim();
    if (!roomName || !displayName || displayName.length > 24 || !/^[\p{L}\p{N} _.-]+$/u.test(displayName) || typeof password !== 'string' || !userId) return NextResponse.json({ error: 'Enter a valid username, room name, and password.' }, { status: 400 });
    const { data: room, error } = await admin.from('rooms').select('id,name,password_hash').eq('name', roomName).maybeSingle();
    if (error || !room || !(await bcrypt.compare(password, room.password_hash))) return NextResponse.json({ error: 'Room not found or password is incorrect.' }, { status: 401 });
    const { error: memberError } = await admin.from('room_members').upsert({ room_id: room.id, user_id: userId, username: displayName }, { onConflict: 'room_id,user_id' });
    if (memberError) return NextResponse.json({ error: memberError.message }, { status: 400 });
    return NextResponse.json({ room: { id: room.id, name: room.name }, username: displayName });
  } catch { return NextResponse.json({ error: 'Could not join room.' }, { status: 400 }); }
}
