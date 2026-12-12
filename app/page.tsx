'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase-browser';
import { Send, ImagePlus, Smile, LogOut, MessageCircle, Users, Edit, Trash2, LockKeyhole, Reply, RotateCw, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { AdBanner } from '@/app/components/AdBanner';
import { FloatingAdButton } from '@/app/components/FloatingAdButton';
import { ad } from '@/lib/ads';
type Room = { id: string; name: string; showads?: boolean };
type Msg = { id: string; room_id: string; user_id: string; username: string; content: string | null; image_path: string | null; created_at: string; edited_at: string | null; reply_to_id?: string | null; reply_username?: string | null; reply_excerpt?: string | null };

function replyExcerpt(m: { content: string | null; image_path: string | null }) {
  const text = m.content?.trim();
  if (!text) return 'Photo';
  return text.length > 120 ? text.slice(0, 117) + '…' : text;
}
const EMOJIS = ['😀','😂','🥹','😍','😘','😊','😉','😭','😎','🤔','👍','❤️','🔥','🎉','🙏','🙌','💯','✨','😴','🤝'];
export default function Home() {
  const [userId, setUserId] = useState('');
  const [username, setUsername] = useState('');
  const [roomName, setRoomName] = useState('');
  const [password, setPassword] = useState('');
  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [acting, setActing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [selectedFile, setSelectedFile] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [adDismissed, setAdDismissed] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<Msg | null>(null);
  const [editText, setEditText] = useState('');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tooltipUserId, setTooltipUserId] = useState<string | null>(null);
  const [tooltipUserName, setTooltipUserName] = useState('');
  const [tooltipLastActiveAt, setTooltipLastActiveAt] = useState<string | null>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const [tooltipOnline, setTooltipOnline] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [tooltipX, setTooltipX] = useState(0);
  const [tooltipY, setTooltipY] = useState(0);
  const [presence, setPresence] = useState<Map<string, { user_id: string; username: string; online_at: string }>>(new Map());
  const bottom = useRef<HTMLDivElement>(null);
  const chatAreaRef = useRef<HTMLElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimer = useRef<number | null>(null);
  const draftSaveTimer = useRef<number | null>(null);
  const messagesPollTimer = useRef<number | null>(null);
  const lastMsgIdRef = useRef<string | null>(null);
  const urlRead = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gestureDoneRef = useRef(false);
  const messagesRef = useRef<Msg[]>([]);
  const [olderMessagesLoaded, setOlderMessagesLoaded] = useState(false);
  const [oldestMessageCreatedAt, setOldestMessageCreatedAt] = useState<string | null>(null);
  const [newMessageCount, setNewMessageCount] = useState(0);
  const [hasMoreOlder, setHasMoreOlder] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const isLoadingOlderRef = useRef(false);
  const olderMessagesLoadedRef = useRef(false);
  const scrolledUpRef = useRef(false);
  const [scrolledToTop, setScrolledToTop] = useState(true);
  const [scrolledUp, setScrolledUp] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && !urlRead.current) {
      const rp = new URLSearchParams(window.location.search).get('room');
      if (rp && !roomName) { setRoomName(rp); }
      urlRead.current = true;
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRoomId = localStorage.getItem('rb_room_id');
      const savedRoomName = localStorage.getItem('rb_room_name');
      const savedUsername = localStorage.getItem('rb_username');
      const savedUserId = localStorage.getItem('rb_user_id');
      if (savedRoomId && savedRoomName && savedUsername && savedUserId) {
        // Restore userId from localStorage so joinRoom() works immediately
        // without waiting for the async auth effect below. Messages render
        // without the `mine` class briefly if userId hasn't been set yet,
        // then self-correct on re-render once userId is available.
        setUserId(savedUserId);
        setRoomName(savedRoomName);
        setUsername(savedUsername);
        setRoom({ id: savedRoomId, name: savedRoomName });
        (async () => {
          const { data } = await supabase.from('messages').select('*').eq('room_id', savedRoomId).gte('created_at', new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()).order('created_at', { ascending: false }).limit(30);
          if (data) {
            setMessages([...data].reverse());
            setOldestMessageCreatedAt(data[data.length - 1]?.created_at || null);
            setHasMoreOlder(data.length === 30);
            setHasMoreOlder(data.length === 30);
          }
          startMessagesPoll(savedRoomId);
        })();
      }
    }
  }, []);

  // Restore draft for the current room from localStorage on mount or room switch
  useEffect(() => {
    if (typeof window !== 'undefined' && room) {
      try {
        const existing = localStorage.getItem('rb_draft');
        const obj = existing ? JSON.parse(existing) : {};
        setDraft(obj[room.id] || '');
      } catch {
        setDraft('');
      }
    }
  }, [room]);

  // Restore previously loaded older messages after a connectivity refresh
  useEffect(() => {
    if (typeof window !== 'undefined' && room) {
      try {
        const existing = localStorage.getItem('rb_msg_page');
        const obj = existing ? JSON.parse(existing) : {};
        const saved = obj[room.id];
        if (saved && saved.oldestCreatedAt) {
          setOldestMessageCreatedAt(saved.oldestCreatedAt);
          setOlderMessagesLoaded(true);
          setHasMoreOlder(saved.count === 30);
          loadOlderMessages(saved.oldestCreatedAt, true);
        }
      } catch {
        // silently skip
      }
    }
  }, [room]);

  // Auto-focus composer textarea when room loads or switches
  useEffect(() => {
    if (typeof window !== 'undefined' && room && messageRef.current) {
      messageRef.current.focus();
    }
  }, [room]);

  useEffect(() => {
    olderMessagesLoadedRef.current = olderMessagesLoaded;
    isLoadingOlderRef.current = isLoadingOlder;
    scrolledUpRef.current = scrolledUp;
    messagesRef.current = messages;
  }, [olderMessagesLoaded, isLoadingOlder, scrolledUp, messages]);

  useEffect(() => {
    let alive = true;
    (async () => {
      let { data } = await supabase.auth.getSession();
      if (!data.session) {
        const result = await supabase.auth.signInAnonymously();
        data = { ...data, session: result.data.session };
      }
      if (alive && data.session) {
        const authUserId = data.session.user.id;
        setUserId(authUserId);
        // Re-sync room_members membership when the auth UUID changed
        // (e.g. anonymous session expired overnight). Without this, sendMessage
        // inserts with a user_id that isn't in room_members and RLS rejects it.
        if (typeof window !== 'undefined') {
          const savedRoomId = localStorage.getItem('rb_room_id');
          const savedRoomName = localStorage.getItem('rb_room_name');
          const savedUsername = localStorage.getItem('rb_username');
          const savedUserId = localStorage.getItem('rb_user_id');
          if (savedRoomId && savedRoomName && savedUsername && savedUserId && savedUserId !== authUserId) {
            try {
              await supabase.from('room_members').upsert(
                { room_id: savedRoomId, user_id: authUserId, username: savedUsername },
                { onConflict: 'room_id,user_id' }
              );
              localStorage.setItem('rb_user_id', authUserId);
              // Re-fetch messages now that membership is synced. Effect 1 may
              // have fetched empty if RLS blocked the SELECT before the new UUID
              // was added to room_members (anonymous session expired overnight).
              try {
                const { data: refetched } = await supabase.from('messages').select('*').eq('room_id', savedRoomId).gte('created_at', new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()).order('created_at', { ascending: false }).limit(30);
                if (refetched) setMessages([...refetched].reverse());
                startMessagesPoll(savedRoomId);
              } catch {}
            } catch {}
          }
        }
      }
    })();
    return () => { alive = false; };
  }, []);

  function pinMessagesToEnd() {
    if (olderMessagesLoadedRef.current) return;
    const el = chatAreaRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }

  useEffect(() => {
    pinMessagesToEnd();
    const id = requestAnimationFrame(pinMessagesToEnd);
    return () => cancelAnimationFrame(id);
  }, [messages, adDismissed]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const apply = () => {
      document.documentElement.style.setProperty('--vvh', `${vv.height}px`);
      const el = chatAreaRef.current;
      if (!el) return;
      // Don't auto-scroll to bottom when viewing older messages
      if (olderMessagesLoadedRef.current) return;
      const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
      if (gap < 160) el.scrollTop = el.scrollHeight;
    };
    apply();
    vv.addEventListener('resize', apply);
    vv.addEventListener('scroll', apply);
    return () => { vv.removeEventListener('resize', apply); vv.removeEventListener('scroll', apply); };
  }, []);

  // Track whether user is scrolled to the top of the chat area
  // so the "Load previous" button only shows at the top
  // Also track whether user has scrolled up from bottom
  // so the "See new messages" button shows when new messages arrive
  useEffect(() => {
    const el = chatAreaRef.current;
    if (!el) return;
    const onScroll = () => {
      setScrolledToTop(el.scrollTop <= 2);
      // User is scrolled up from bottom if there's space below
      setScrolledUp(el.scrollTop < el.scrollHeight - el.clientHeight - 2);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    // Set initial state
    onScroll();
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const start = () => {
      if (gestureDoneRef.current) return;
      gestureDoneRef.current = true;
      if (typeof window !== 'undefined') {
        audioRef.current = new Audio('/audio/message-pop.mp3');
        audioRef.current.preload = 'auto';
      }
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
    };
    document.addEventListener('pointerdown', start, { once: true });
    document.addEventListener('keydown', start, { once: true });
    return () => {
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
    };
  }, []);

  function playRemoteMessageSound() {
    if (!gestureDoneRef.current || !audioRef.current) return;
    const playOnce = () => {
      if (!audioRef.current) return;
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    };
    playOnce();
    setTimeout(playOnce, 180);
  }

  async function createRoom() {
    setBusy(true);
    setError('');
    const r = await fetch('/api/rooms/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: roomName, password })
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setError(d.error); return; }
    await joinRoom();
  }

  async function joinRoom() {
    if (!userId) {
      setError('Connecting securely… try again in a moment.');
      return;
    }
    setBusy(true);
    setError('');
    const { data: sessionData } = await supabase.auth.getSession();
    const r = await fetch('/api/rooms/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionData.session?.access_token || ''}` },
      body: JSON.stringify({ name: roomName, password, username })
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setError(d.error); return; }
    setRoom(d.room);
    setUsername(d.username);
    // Sync userId with the auth session so it matches what room_members stores.
    // Without this, userId can be a stale localStorage value while auth.uid()
    // is a different UUID, causing RLS to reject message inserts.
    if (sessionData.session) setUserId(sessionData.session.user.id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '?room=' + encodeURIComponent(d.room.name));
      localStorage.setItem('rb_room_id', d.room.id);
      localStorage.setItem('rb_room_name', d.room.name);
      localStorage.setItem('rb_username', username);
      localStorage.setItem('rb_user_id', sessionData.session?.user.id || userId);
      const memberId = sessionData.session?.user.id || userId;
      await supabase.from('room_members').update({ last_active_at: new Date().toISOString() }).eq('room_id', d.room.id).eq('user_id', memberId);
    }
    const { data } = await supabase.from('messages').select('*').eq('room_id', d.room.id).gte('created_at', new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()).order('created_at', { ascending: false }).limit(30);
    setMessages([...(data || [])].reverse());
    setOldestMessageCreatedAt(data?.[data.length - 1]?.created_at || null);
    setHasMoreOlder(data?.length === 30);
    startMessagesPoll(d.room.id);
  }

  useEffect(() => {
    if (!room || !userId) return;
    const channel = supabase.channel(`room:${room.id}`, {
      config: { private: true, presence: { key: userId }, broadcast: { self: false } }
    });
    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${room.id}` }, payload => {
      const isRemote = payload.new.user_id !== userId;
      setMessages(prev => {
        const next = prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new as Msg];
        if (isRemote && next.length > prev.length) playRemoteMessageSound();
        return next;
      });
    });
    channel.on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (payload.userId === userId) return;
      setTyping(prev => payload.isTyping ? [...new Set([...prev, payload.username])] : prev.filter(n => n !== payload.username));
    });
    const refreshPresence = () => {
      const presences = channel.presenceState() as Record<string, unknown>;
      const next: Map<string, { user_id: string; username: string; online_at: string }> = new Map();
      for (const [key, value] of Object.entries(presences)) {
        const arr = Array.isArray(value) ? value : [value];
        arr.forEach((p) => {
          const pp = p as { user_id?: string; username?: string; online_at?: string };
          const id = pp.user_id || key;
          if (id) next.set(id, { user_id: id, username: pp.username ?? '', online_at: pp.online_at ?? '' });
        });
      }
      next.set(userId, { user_id: userId, username, online_at: new Date().toISOString() });
      setPresence(next);
    };
    channel.on('presence', { event: 'sync' }, refreshPresence);
    channel.on('presence', { event: 'join' }, refreshPresence);
    channel.on('presence', { event: 'leave' }, refreshPresence);
    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        sessionStorage.removeItem('rb_reload_on_channel_error');
        channel.track({ user_id: userId, username, online_at: new Date().toISOString() });
      } else if (status === 'CHANNEL_ERROR') {
        // Auto-reconnect: reload the page to re-establish the realtime
        // channel after a connection drop (e.g. user returns to an idle tab).
        // sessionStorage guard prevents an infinite reload loop if the
        // connection is genuinely down; the flag clears on SUBSCRIBED so
        // future drops can also auto-recover.
        if (!sessionStorage.getItem('rb_reload_on_channel_error')) {
          sessionStorage.setItem('rb_reload_on_channel_error', '1');
          window.location.reload();
        }
      }
    });
    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [room, userId, username]);

  useEffect(() => {
    if (!room || !userId) return;
    let timer = 0;
    let last = 0;
    const pulse = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (Date.now() - last < 10000) return;
        last = Date.now();
        channelRef.current?.track?.({ user_id: userId, username, online_at: new Date().toISOString() });
        void supabase.from('room_members').update({ last_active_at: new Date().toISOString() }).eq('room_id', room.id).eq('user_id', userId);
      }, 300);
    };
    document.addEventListener('click', pulse);
    document.addEventListener('keydown', pulse);
    const area = chatAreaRef.current;
    area?.addEventListener('scroll', pulse, { passive: true });
    const onHide = () => { channelRef.current?.track?.({ user_id: userId, username, online_at: new Date().toISOString() }); };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('click', pulse);
      document.removeEventListener('keydown', pulse);
      area?.removeEventListener('scroll', pulse);
      document.removeEventListener('visibilitychange', onHide);
      window.clearTimeout(timer);
    };
  }, [room, userId, username]);

  async function sendMessage() {
    const text = draft.trim();
    if (!room || (!text && !fileRef.current?.files?.[0])) return;
    setBusy(true);
    setError('');
    let image_path: string | null = null;
    const file = fileRef.current?.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
        setError('Choose an image up to 5 MB.');
        setBusy(false);
        return;
      }
      try {
        const path = `${room.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const { error: upErr } = await supabase.storage.from('chat-images').upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) {
          setError(upErr.message);
          setBusy(false);
          return;
        }
        image_path = path;
        if (fileRef.current) fileRef.current.value = '';
        setSelectedFile(false);
        setSelectedFileName('');
      } catch {
        setError('Image upload failed.');
        setBusy(false);
        return;
      }
    }
    try {
      const reply = replyTo;
      const row: { room_id: string; user_id: string; username: string; content: string | null; image_path: string | null; reply_to_id?: string } = { room_id: room.id, user_id: userId, username, content: text || null, image_path };
      if (reply?.id) row.reply_to_id = reply.id;
      const { data: inserted, error: sendErr } = await supabase.from('messages').insert(row).select();
      if (sendErr || !inserted?.[0]) {
        setError(reply ? `Reply was not sent. ${sendErr?.message || 'Try again, or cancel the reply.'}` : (sendErr?.message || 'Failed to send message.'));
        setBusy(false);
        return;
      }
      const saved = inserted[0];
      const newMsg = {
        id: saved.id,
        room_id: room.id,
        user_id: userId,
        username,
        content: text || null,
        image_path,
        created_at: new Date().toISOString(),
        edited_at: null,
        reply_to_id: saved.reply_to_id ?? reply?.id ?? null,
        reply_username: saved.reply_username ?? reply?.username ?? null,
        reply_excerpt: saved.reply_excerpt ?? (reply ? replyExcerpt(reply) : null)
      };
      setMessages(prev => [...prev, newMsg]);
      setDraft('');
      // Reset older-messages state: sending puts user back at latest
      setOlderMessagesLoaded(false);
      olderMessagesLoadedRef.current = false;
      scrolledUpRef.current = false;
      setNewMessageCount(0);
      setOldestMessageCreatedAt(null);
      // Clear persisted draft for this room from localStorage
      if (typeof window !== 'undefined') {
        try {
          const existing = localStorage.getItem('rb_draft');
          const obj = existing ? JSON.parse(existing) : {};
          delete obj[room.id];
          localStorage.setItem('rb_draft', JSON.stringify(obj));
        } catch {
          // silently skip
        }
      }
      setReplyTo(null);
      await supabase.from('room_members').update({ last_active_at: new Date().toISOString() }).eq('room_id', room.id).eq('user_id', userId);
    } catch {
      setError('Failed to send message.');
    } finally {
      setBusy(false);
    }
    channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { userId, username, isTyping: false } });
  }

  async function handleEditMessage(messageId: string) {
    if (acting || !editText.trim()) { if (!editText.trim()) setError('Message cannot be empty.'); return; }
    setActing('Saving…');
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) { setError('Session expired. Please rejoin the room.'); return; }
      const res = await fetch(`/api/rooms/messages/${messageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionData.session.access_token}` },
        body: JSON.stringify({ content: editText.trim() })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setError(err.error || `Edit failed (${res.status}).`);
        return;
      }
      const data = await res.json();
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, content: data.message.content } : m));
      setEditingMessageId(null);
      setEditText('');
      setToast({ message: 'Message edited.', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch { setError('Failed to edit message.'); }
    finally { setActing(null); }
  }

  async function deleteMessage(messageId: string) {
    if (acting) return;
    setActing('Deleting…');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const res = await fetch(`/api/rooms/messages/${messageId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${sessionData.session?.access_token || ''}` }
      });
      if (!res.ok) {
        setError('Failed to delete message.');
        return;
      }
      setMessages(prev => prev.filter(m => m.id !== messageId));
      setToast({ message: 'Message deleted.', type: 'success' });
      setTimeout(() => setToast(null), 3000);
    } catch { setError('Failed to delete message.'); }
    finally { setActing(null); }
  }

  function startMessagesPoll(roomId: string) {
    if (messagesPollTimer.current) return;
    messagesPollTimer.current = window.setInterval(async () => {
      if (!roomId) return;
      try {
        const { data } = await supabase.from('messages').select('*').eq('room_id', roomId).gt('created_at', new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()).order('created_at', { ascending: false }).limit(50);
        if (data) {
          const latestDbId = data[0]?.id;
          if (latestDbId && latestDbId !== lastMsgIdRef.current) {
            lastMsgIdRef.current = latestDbId;
            setMessages(prev => {
              const existingIds = new Set(prev.map(m => m.id));
              const newMessages = [...data].reverse().filter(m => !existingIds.has(m.id)) as Msg[];
              const hasRemote = newMessages.some(m => m.user_id !== userId);
              if (newMessages.length > 0 && hasRemote) playRemoteMessageSound();
              // If user is scrolled up from bottom, count new remote messages for "See new messages" button
              if (scrolledUpRef.current && hasRemote) {
                setNewMessageCount(prevCount => prevCount + newMessages.filter(m => m.user_id !== userId).length);
              }
              return newMessages.length > 0 ? [...prev, ...newMessages] : prev;
            });
          }
        }
      } catch {}
    }, 5000);
  }

  function stopMessagesPoll() {
    if (messagesPollTimer.current) {
      window.clearInterval(messagesPollTimer.current);
      messagesPollTimer.current = null;
    }
  }

  async function refreshMessages() {
    if (!room) return;
    try {
      const { data } = await supabase.from('messages').select('*').eq('room_id', room.id).order('created_at', { ascending: false }).limit(1);
      if (data && data[0] && data[0].id !== lastMsgIdRef.current) {
        lastMsgIdRef.current = data[0].id;
        setMessages(prev => {
          const ids = new Set(prev.map(m => m.id));
          if (!ids.has(data[0].id)) return [...prev, data[0]];
          return prev;
        });
      }
    } catch {}
  }

  const loadOlderMessages = useCallback(async (beforeCreatedAt: string, restoreScroll = false) => {
    if (!room || isLoadingOlderRef.current) return;
    setIsLoadingOlder(true);
    try {
      const { data } = await supabase.from('messages').select('*').eq('room_id', room.id).lt('created_at', beforeCreatedAt).order('created_at', { ascending: false }).limit(30);
      if (data) {
        const older = [...data].reverse();
        // Filter out any already-loaded messages (by id)
        const existingIds = new Set(messagesRef.current.map(m => m.id));
        const uniqueOlder = older.filter(m => !existingIds.has(m.id));
        if (uniqueOlder.length > 0) {
          const el = chatAreaRef.current;
          const beforeHeight = el ? el.scrollHeight : 0;
          const beforeTop = el ? el.scrollTop : 0;
          setOlderMessagesLoaded(true);
          olderMessagesLoadedRef.current = true;
          setMessages(prev => [...uniqueOlder, ...prev]);
          setOldestMessageCreatedAt(uniqueOlder[uniqueOlder.length - 1].created_at);
          setHasMoreOlder(data.length === 30);
          // Persist to localStorage
          try {
            const existing = localStorage.getItem('rb_msg_page');
            const obj = existing ? JSON.parse(existing) : {};
            obj[room.id] = { oldestCreatedAt: uniqueOlder[uniqueOlder.length - 1].created_at, count: uniqueOlder.length };
            localStorage.setItem('rb_msg_page', JSON.stringify(obj));
          } catch {
            // silently skip
          }
          // Restore scroll position so user's view doesn't jump
          if (restoreScroll && el) {
            requestAnimationFrame(() => {
              el.scrollTop = el.scrollHeight - beforeHeight + beforeTop;
            });
          }
        } else {
          setHasMoreOlder(false);
        }
      }
    } catch {
      setError('Failed to load older messages.');
    } finally {
      setIsLoadingOlder(false);
    }
  }, [room]);

  const fileRef = useRef<HTMLInputElement>(null);

  function updateDraft(value: string) {
    setDraft(value);
    if (!room) return;
    channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { userId, username, isTyping: true } });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => channelRef.current?.send({ type: 'broadcast', event: 'typing', payload: { userId, username, isTyping: false } }), 1200);
    // Debounced auto-save of draft to localStorage (single rb_draft key, per-room)
    if (draftSaveTimer.current) clearTimeout(draftSaveTimer.current);
    draftSaveTimer.current = window.setTimeout(() => {
      try {
        const existing = localStorage.getItem('rb_draft');
        const obj = existing ? JSON.parse(existing) : {};
        obj[room.id] = value;
        localStorage.setItem('rb_draft', JSON.stringify(obj));
      } catch {
        // localStorage unavailable, corrupted, or quota exceeded — silently skip
      }
    }, 300);
  }

  // A user is "online" only if their presence heartbeat is fresh.
  // Supabase keeps a departed tab's presence entry until its heartbeat
  // expires (~30-60s), so we treat anything older than 30s as offline.
  function isOnline(userId: string): boolean {
    const pres = presence.get(userId);
    return pres ? Date.now() - Date.parse(pres.online_at) < 30000 : false;
  }

  function formatRelativeTime(isoString: string | null): string {
    if (!isoString) return 'Activity unknown';
    const then = new Date(isoString).getTime();
    const now = Date.now();
    const diffSec = Math.floor((now - then) / 1000);
    if (diffSec < 60) return 'Active less than a minute ago';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `Active ${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `Active ${diffHour} hour${diffHour === 1 ? '' : 's'} ago`;
    const diffDay = Math.floor(diffHour / 24);
    return `Inactive for ${diffDay} day${diffDay === 1 ? '' : 's'}`;
  }

  function handleAvatarClick(m: typeof messages[number], clientX: number, clientY: number) {
    setEditingMessageId(null);
    if (m.user_id === userId || !room) return;
    const presenceOnline = isOnline(m.user_id);
    let localAt: string | null = null;
    for (const x of messages) {
      if (x.user_id === m.user_id && (!localAt || x.created_at > localAt)) localAt = x.created_at;
    }
    setTooltipUserId(m.user_id);
    setTooltipUserName(m.username);
    setTooltipOnline(presenceOnline);
    setTooltipLastActiveAt(presenceOnline ? null : localAt);
    setTooltipX(clientX + 8);
    setTooltipY(clientY + 12);
    setTooltipOpen(true);
    if (presenceOnline) return;
    if (typeof supabase.rpc !== 'function') return;
    void Promise.resolve(supabase.rpc('member_last_active', { p_room: room.id, p_user: m.user_id })).then(({ data, error }) => {
      if (error || !data) return;
      setTooltipLastActiveAt(prev => !prev || Date.parse(data) > Date.parse(prev) ? data : prev);
    }).catch(() => {});
  }

  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      const el = e.target as HTMLElement | null;
      if (el?.closest?.('.avatar-wrap')) return;
      if (tooltipOpen && tooltipRef.current && !tooltipRef.current.contains(e.target as Node)) {
        setTooltipOpen(false);
      }
    }
    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, [tooltipOpen]);

  async function leave() {
    if (room) {
      await supabase.from('room_members').delete().eq('room_id', room.id).eq('user_id', userId);
    }
    stopMessagesPoll();
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('rb_room_id');
        localStorage.removeItem('rb_room_name');
        localStorage.removeItem('rb_username');
        localStorage.removeItem('rb_user_id');
        localStorage.removeItem('rb_draft');
        // Remove this room's older-message pagination state
        if (room) {
          try {
            const existing = localStorage.getItem('rb_msg_page');
            if (existing) {
              const obj = JSON.parse(existing);
              delete obj[room.id];
              if (Object.keys(obj).length === 0) {
                localStorage.removeItem('rb_msg_page');
              } else {
                localStorage.setItem('rb_msg_page', JSON.stringify(obj));
              }
            }
          } catch {
            // silently skip
          }
        }
      } catch {
        // localStorage unavailable — silently skip
      }
    }
    setRoom(null);
    setMessages([]);
    setTyping([]);
    setPassword('');
    setRoomName('');
    olderMessagesLoadedRef.current = false;
  }

  const baseFiltered = messages.filter(m =>
    !searchQuery || m.content?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(olderMessagesLoaded ? undefined : -30);
  // Ensure the reply target message stays rendered so scroll-to-original can find it.
  const messagesToShow = replyTo && !baseFiltered.some(m => m.id === replyTo.id)
    ? [...baseFiltered, replyTo].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    : baseFiltered;
  const showLoadPrev = room && scrolledToTop && hasMoreOlder && !isLoadingOlder;

  if (!room) {
    return (
      <main className="landing">
        <div className="brand">
          <div className="brand-icon"><MessageCircle aria-hidden="true"/></div>
          <span>room<span className="accent">bridge</span></span>
        </div>
        <form className="join-card" onSubmit={e => { e.preventDefault(); if (!busy) joinRoom(); }}>
          <div className="eyebrow">PRIVATE CONVERSATIONS</div>
          <h1>Your room.<br/><span>Your people.</span></h1>
          <p className="sub">Create a private room or join someone with a room name and password. Messages disappear after 72 hours.</p>
          <label htmlFor="join-username">YOUR USERNAME</label>
          <input id="join-username" autoComplete="nickname" value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. Alex" maxLength={24} />
          <label htmlFor="join-room">ROOM NAME</label>
          <input id="join-room" autoComplete="off" value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="e.g. TestXyz" maxLength={40} />
          <label htmlFor="join-password">ROOM PASSWORD</label>
          <input id="join-password" autoComplete="current-password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" maxLength={72} />
          {error && <div className="error">{error}</div>}
          <div className="visually-hidden" aria-live="polite">{error}</div>
          <button type="submit" className="primary" disabled={busy || !username.trim() || !roomName.trim() || password.length < 8}>
            {busy ? 'Connecting…' : 'Join room'} <span>→</span>
          </button>
          <button type="button" className="secondary" disabled={busy || !username.trim() || !roomName.trim() || password.length < 8} onClick={createRoom}>
            Create a new room
          </button>
          <div className="privacy"><LockKeyhole size={14} aria-hidden="true"/> Private by room membership · No account needed</div>
        </form>
        <footer>ROOMBRIDGE <span>•</span> CHAT WITHOUT THE FOOTPRINT</footer>
      </main>
    );
  }

  return (
    <main className="chat-shell">
      <header className="chat-header">
        <div className="brand small">
          <div className="brand-icon"><MessageCircle aria-hidden="true"/></div>
          <span>room<span className="accent">bridge</span></span>
        </div>
        <div className="room-meta">
          <h1>{room.name}</h1>
          <span>Private room</span>
        </div>
        <div className="room-url">
          <span>{typeof window !== 'undefined' ? window.location.origin + '?room=' + room.name : ''}</span>
          <button type="button" className="copy-url" onClick={() => { navigator.clipboard.writeText(window.location.origin + '?room=' + room.name); }}>Copy link</button>
          <input type="text" placeholder="Search messages..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="search-input" />
          <button type="button" className="refresh-msg" onClick={refreshMessages}>↻</button>
        </div>
        {showLoadPrev && <button type="button" className="load-prev" onClick={() => loadOlderMessages(oldestMessageCreatedAt || '')} aria-label="Load previous messages"><ArrowUpCircle size={14}/> Load previous</button>}
        <button type="button" className="leave" onClick={leave}><LogOut size={16} aria-hidden="true"/> Leave</button>
      </header>
      <section className="chat-area" ref={chatAreaRef}>
        {messagesToShow.map(m =>
          <article
            id={`msg-${m.id}`}
            className={`message ${m.user_id === userId ? 'mine' : ''} ${selectedMessageId === m.id ? 'selected' : ''}`}
            data-own={m.user_id === userId ? 'true' : 'false'}
            key={m.id}
            onClick={() => setSelectedMessageId(m.id === selectedMessageId ? null : m.id)}
          >
            <div className="avatar-wrap" onClick={e => { e.stopPropagation(); handleAvatarClick(m, e.clientX, e.clientY); }}>
              <div className="avatar">{m.username.slice(0, 1).toUpperCase()}</div>
              <span className={`status-indicator ${isOnline(m.user_id) ? 'online' : 'offline'}`} aria-label={isOnline(m.user_id) ? 'Online' : 'Offline'} />
            </div>
            <div className="bubble-wrap">
              <div className="sender">{m.user_id === userId ? 'You' : m.username}{m.edited_at ? ' <span class="edited-tag">edited</span>' : ''}</div>
              <div className="bubble">
                {editingMessageId === m.id ? (
                  <div className="edit-form">
                    <input
                      value={editText}
                      onChange={e => setEditText(e.target.value)}
                      onClick={e => e.stopPropagation()}
                      autoFocus
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleEditMessage(m.id); } }}
                    />
                    <div className="actions">
                      <button type="button" className="send" onClick={e => { e.stopPropagation(); handleEditMessage(m.id); }}>Save</button>
                      <button type="button" className="tool" onClick={e => { e.stopPropagation(); setEditingMessageId(null); }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {typeof m.reply_excerpt === 'string' && m.reply_excerpt && <div className="reply-quote"><span>{m.reply_username || 'Message'}</span><span>{m.reply_excerpt}</span></div>}
                    {m.content && <p>{m.content}</p>}
                    {m.image_path && <ImageMessage path={m.image_path} onClick={url => setLightboxImage(url)} />}
                  </>
                )}
              </div>
              <time>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
              {selectedMessageId === m.id && editingMessageId !== m.id && (
                <div className="message-actions">
                  {m.user_id === userId && <>
                    <button type="button" className="tool" aria-label="Edit message" onClick={e => { e.stopPropagation(); setEditText(m.content || ''); setEditingMessageId(m.id); }}><Edit size={14}/></button>
                    <button type="button" className="tool" aria-label="Delete message" onClick={e => { e.stopPropagation(); if (confirm('Delete this message?')) deleteMessage(m.id); }}><Trash2 size={14}/></button>
                  </>}
                  {!m.reply_to_id && <button type="button" className="tool reply-btn" aria-label="Reply" onClick={e => { e.stopPropagation(); try { const article = e.currentTarget.closest('article'); if (article) { article.scrollIntoView({ block: 'nearest' }); } } catch {} setReplyTo(m); setTimeout(() => messageRef.current?.focus(), 0); }}><Reply size={14} aria-hidden="true"/>Reply</button>}
                </div>
              )}
            </div>
          </article>
        )}
        {scrolledUp && newMessageCount > 0 && (
          <button type="button" className="see-new" onClick={() => {
            const el = chatAreaRef.current;
            if (el) el.scrollTop = el.scrollHeight;
            setNewMessageCount(0);
            setScrolledUp(false);
            scrolledUpRef.current = false;
            setOlderMessagesLoaded(false);
            olderMessagesLoadedRef.current = false;
          }} aria-label="See new messages">
            <ArrowDownCircle size={14}/> See new messages ({newMessageCount})
          </button>
        )}
        <div ref={bottom} />
      </section>
      <div className="typing-line" aria-live="polite">{typing.length > 0 ? `${typing.join(', ')} ${typing.length === 1 ? 'is' : 'are'} typing…` : ' '}</div>
      {acting && (
        <div className="op-loader" role="status" aria-live="polite">
          <span className="spinner" />
          {acting}
        </div>
      )}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
      {tooltipOpen && tooltipUserId && (
        <div ref={tooltipRef} className="tooltip" role="tooltip" aria-label={`${tooltipUserName} activity`} style={{ top: tooltipY, left: tooltipX }}>
          <span>{tooltipUserName}</span>
          <span className={tooltipOnline ? 'online' : ''}>
            {tooltipOnline ? 'Online now' : formatRelativeTime(tooltipLastActiveAt)}
          </span>
        </div>
      )}
      {room && <AdBanner ad={ad} dismissed={adDismissed} onDismiss={() => setAdDismissed(true)} />}
      {room && room.showads !== false && <FloatingAdButton showAds={true} />}
      <section className="composer-wrap">
        {replyTo && (
          <div className="reply-chip">
            <span>Replying to {replyTo.username}</span>
            <span
              className="reply-chip-excerpt"
              onClick={(e) => {
                e.stopPropagation();
                try {
                  const el = document.getElementById(`msg-${replyTo.id}`);
                  if (el) {
                    el.scrollIntoView({ block: 'nearest' });
                  }
                } catch {}
              }}
            >
              {replyExcerpt(replyTo)}
            </span>
            <button type="button" className="tool" aria-label="Cancel reply" onClick={() => setReplyTo(null)}>✕</button>
          </div>
        )}
        {showEmoji && <div className="emoji-panel">{EMOJIS.map(e => <button type="button" aria-label={`Add ${e}`} key={e} onClick={() => updateDraft(draft + e)}>{e}</button>)}</div>}
        <div className="composer">
          <button type="button" className="tool" aria-label="Emoji" aria-expanded={showEmoji} title="Emoji" onClick={() => setShowEmoji(!showEmoji)}><Smile aria-hidden="true"/></button>
          <button type="button" className="tool" aria-label="Attach photo" title="Attach photo" onClick={() => fileRef.current?.click()}><ImagePlus aria-hidden="true"/></button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; setSelectedFile(Boolean(f)); if (f) setSelectedFileName(f.name); }} />
          <textarea ref={messageRef} id="message-draft" aria-label="Message" value={draft} onChange={e => updateDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (e.nativeEvent.isComposing || e.keyCode === 229) return; sendMessage(); } }} placeholder="Write a message…" />
          <button type="button" className="send" aria-label="Send message" disabled={busy || (!draft.trim() && !selectedFile)} onClick={sendMessage}><Send size={17} aria-hidden="true"/></button>
        </div>
        {error && <div className="error compact">{error}</div>}
        {selectedFileName && (
          <div className="selected-file-chip" role="status" aria-live="polite">
            <span>📎 {selectedFileName}</span>
            <button type="button" className="tool" onClick={() => { if (fileRef.current) fileRef.current.value = ''; setSelectedFile(false); setSelectedFileName(''); }} aria-label="Remove attached file">✕</button>
          </div>
        )}
        <div className="visually-hidden" aria-live="polite">{error}</div>
        <div className="composer-hint"><Users size={12} aria-hidden="true"/> Photos up to 5 MB<span className="composer-hint-spacer"></span><button type="button" className="composer-hint-refresh" onClick={() => { window.location.reload(); }}><RotateCw size={14} aria-hidden="true"/></button></div>
      </section>
      {lightboxImage && <Lightbox imageUrl={lightboxImage} onClose={() => setLightboxImage(null)} />}
    </main>
  );
}

function ImageMessage({ path, onClick }: { path: string; onClick?: (url: string) => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let active = true;
    supabase.storage.from('chat-images').createSignedUrl(path, 300).then(({ data }) => {
      if (active) setUrl(data?.signedUrl || '');
    });
    return () => { active = false; };
  }, [path]);
  return url ? <img className="chat-image" src={url} alt="Shared photo" onClick={e => { e.stopPropagation(); onClick?.(url); }} /> : <div className="image-loading">Loading photo…</div>;
}

function Lightbox({ imageUrl, onClose }: { imageUrl: string; onClose: () => void }) {
  return (
    <div className="lightbox-backdrop" onClick={onClose}>
      <div className="lightbox-content" onClick={e => e.stopPropagation()}>
        <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close image">✕</button>
        <img className="lightbox-img" src={imageUrl} alt="Enlarged image" />
      </div>
    </div>
  );
}