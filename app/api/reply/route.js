import { NextResponse } from 'next/server';
import { db, safeEqual } from '@/lib/db';
import { sendMail } from '@/lib/mail';
import { siteUrl, EDITOR_EMAIL } from '@/lib/config';

export const runtime = 'nodejs';

export async function POST(req) {
  const d = db();
  if (!d) return NextResponse.json({ error: 'Not configured' }, { status: 503 });
  const { id, t, body } = await req.json().catch(() => ({}));
  const text = typeof body === 'string' ? body.trim().slice(0, 5000) : '';
  if (!text) return NextResponse.json({ error: 'Please write a message.' }, { status: 400 });

  const { data: p } = await d.from('pieces').select('id,title,token,status,writer:writers(name,email)').eq('id', id).maybeSingle();
  if (!p || !safeEqual(p.token, String(t || ''))) return NextResponse.json({ error: 'Link not valid.' }, { status: 403 });
  if (p.status === 'declined') return NextResponse.json({ error: 'This submission is closed.' }, { status: 400 });

  // Flood guard: at most 20 writer messages per piece per day.
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await d.from('messages').select('id', { count: 'exact', head: true }).eq('piece_id', p.id).eq('sender', 'writer').gte('created_at', since);
  if ((count || 0) >= 20) return NextResponse.json({ error: 'Too many messages today. Please wait for the editors to reply.' }, { status: 429 });

  await d.from('messages').insert({ piece_id: p.id, sender: 'writer', body: text });
  await sendMail({
    to: EDITOR_EMAIL(),
    subject: `Reply from ${p.writer?.name} – ${p.title}`,
    replyTo: p.writer?.email,
    text: `${p.writer?.name} wrote:\n\n${text}\n\nReply here: ${siteUrl(`/admin/${p.id}`)}\n`,
  });
  return NextResponse.json({ ok: true });
}
