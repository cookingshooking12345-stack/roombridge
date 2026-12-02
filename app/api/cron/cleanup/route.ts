import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST() {
  const supaUrl = process.env.SUPA_URL;
  const cleanupSecret = process.env.CLEANUP_SECRET;

  if (!supaUrl || !cleanupSecret) {
    return NextResponse.json({ error: 'Missing SUPA_URL or CLEANUP_SECRET env vars.' }, { status: 500 });
  }

  const edgeUrl = `${supaUrl.replace(/\/+$/, '')}/functions/v1/cleanup-expired`;

  const res = await fetch(edgeUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cleanupSecret}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    return NextResponse.json({ error: `Edge function returned ${res.status}: ${text}` }, { status: 502 });
  }

  const data = await res.json();
  return NextResponse.json(data);
}
