import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const db = createClient(Deno.env.get('SUPA_URL')!, Deno.env.get('SUPA_SERVICE_ROLE_KEY')!);
  const cutoff = new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString();
  const { data: expired, error } = await db.from('messages').select('image_path').lt('created_at', cutoff).not('image_path', 'is', null);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const paths = [...new Set((expired || []).map(x => x.image_path).filter(Boolean))] as string[];
  for (let i = 0; i < paths.length; i += 100) {
    const { error: storageError } = await db.storage.from('chat-images').remove(paths.slice(i, i + 100));
    if (storageError) return Response.json({ error: storageError.message }, { status: 500 });
  }
  const { data: deleted, error: deleteError } = await db.from('messages').delete().lt('created_at', cutoff).select('id');
  if (deleteError) return Response.json({ error: deleteError.message }, { status: 500 });

  // Trim each room to the latest 30 messages
  const { data: trimmed, error: trimError } = await db.rpc('trim_messages_per_room');
  if (trimError) return Response.json({ error: trimError.message }, { status: 500 });

  return Response.json({ deletedMessages: deleted?.length || 0, deletedImages: paths.length, trimmedMessages: trimmed || 0 });
});
