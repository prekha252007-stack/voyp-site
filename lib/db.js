import 'server-only';
import { createClient } from '@supabase/supabase-js';

let client = null;

/** Server-only Supabase client (service role). Returns null if not configured yet. */
export function db() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

const PIECE_WITH_WRITER = '*, writer:writers(id,name,slug,city,bio)';

export async function getPublished(limit = 60) {
  const d = db();
  if (!d) return [];
  const { data } = await d
    .from('pieces')
    .select(PIECE_WITH_WRITER)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit);
  return data || [];
}

export async function getPublishedBySection(section, limit = 50) {
  const d = db();
  if (!d) return [];
  const { data } = await d
    .from('pieces')
    .select(PIECE_WITH_WRITER)
    .eq('status', 'published')
    .eq('section', section)
    .order('published_at', { ascending: false })
    .limit(limit);
  return data || [];
}

export async function getArticle(slug) {
  const d = db();
  if (!d) return null;
  const { data } = await d
    .from('pieces')
    .select(PIECE_WITH_WRITER)
    .eq('status', 'published')
    .eq('slug', slug)
    .maybeSingle();
  return data;
}

export async function getWriters() {
  const d = db();
  if (!d) return [];
  const { data } = await d
    .from('writers')
    .select('id,name,slug,city,bio,pieces!inner(id,status)')
    .eq('pieces.status', 'published')
    .order('name');
  return (data || []).map((w) => ({ ...w, count: w.pieces.length }));
}

export async function getWriter(slug) {
  const d = db();
  if (!d) return null;
  const { data: writer } = await d.from('writers').select('id,name,slug,city,bio').eq('slug', slug).maybeSingle();
  if (!writer) return null;
  const { data: pieces } = await d
    .from('pieces')
    .select('*')
    .eq('writer_id', writer.id)
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (!pieces || !pieces.length) return null;
  return { ...writer, pieces };
}

export async function getPieceForWriter(id, token) {
  const d = db();
  if (!d || !id || !token) return null;
  const { data } = await d.from('pieces').select(PIECE_WITH_WRITER).eq('id', id).maybeSingle();
  if (!data || !safeEqual(data.token, token)) return null;
  const { data: msgs } = await d.from('messages').select('*').eq('piece_id', id).order('created_at');
  return { ...data, messages: msgs || [] };
}

export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
