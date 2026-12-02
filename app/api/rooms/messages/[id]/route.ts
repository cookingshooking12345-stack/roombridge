import { NextResponse } from 'next/server';
import { admin } from '@/lib/supabase-admin';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { data: authData, error: authError } = await admin.auth.getUser(req.headers.get('authorization')?.replace(/^Bearer\s+/i, ''));
    if (authError || !authData.user) return NextResponse.json({ error: 'Session expired.' }, { status: 401 });
    const userId = authData.user.id;
    const { content } = await req.json();
    if (!content || content.trim().length === 0 || content.length > 4000) return NextResponse.json({ error: 'Invalid message content.' }, { status: 400 });
    const { id } = await params;
    const { data: msg, error } = await admin.from('messages').select('id, user_id').eq('id', id).single();
    if (error || !msg) return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
    if (msg.user_id !== userId) return NextResponse.json({ error: 'Not authorized to edit this message.' }, { status: 403 });
    const { data: updated, error: updateErr } = await admin.from('messages').update({ content: content.trim() }).eq('id', id).select();
    if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 400 });
    return NextResponse.json({ message: updated[0] });
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { data: authData, error: authError } = await admin.auth.getUser(req.headers.get('authorization')?.replace(/^Bearer\s+/i, ''));
    if (authError || !authData.user) return NextResponse.json({ error: 'Session expired.' }, { status: 401 });
    const userId = authData.user.id;
    const { id } = await params;
    const { data: msg, error } = await admin.from('messages').select('id, user_id').eq('id', id).single();
    if (error || !msg) return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
    if (msg.user_id !== userId) return NextResponse.json({ error: 'Not authorized to delete this message.' }, { status: 403 });
    const { error: deleteErr } = await admin.from('messages').delete().eq('id', id);
    if (deleteErr) return NextResponse.json({ error: deleteErr.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
}