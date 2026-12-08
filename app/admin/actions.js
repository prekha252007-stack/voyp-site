'use server';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { sendMail } from '@/lib/mail';
import { checkPassword, makeSessionValue, requireAdmin, SESSION_COOKIE, SESSION_MAX_AGE } from '@/lib/auth';
import { SECTIONS, STATUS_LABELS, siteUrl, EDITOR_EMAIL } from '@/lib/config';
import { slugify } from '@/lib/util';
import { toStoredContent } from '@/lib/richtext';

const s = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function login(_prev, formData) {
  await new Promise((r) => setTimeout(r, 600)); // slow down guessing
  if (!checkPassword(s(formData.get('password'), 200))) return { error: 'Wrong password.' };
  (await cookies()).set(SESSION_COOKIE, makeSessionValue(), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: SESSION_MAX_AGE,
  });
  redirect('/admin');
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/admin/login');
}

function refreshPublic(slug, writerSlug) {
  revalidatePath('/');
  revalidatePath('/writers');
  SECTIONS.forEach((x) => revalidatePath(`/section/${x.slug}`));
  if (slug) revalidatePath(`/article/${slug}`);
  if (writerSlug) revalidatePath(`/writers/${writerSlug}`);
}

async function loadPiece(id) {
  const { data } = await db().from('pieces').select('*, writer:writers(*)').eq('id', id).maybeSingle();
  if (!data) throw new Error('Piece not found');
  return data;
}

function statusLink(p) {
  return siteUrl(`/status?id=${p.id}&t=${p.token}`);
}

/** Message the writer (optionally with a status change). */
export async function sendMessage(formData) {
  await requireAdmin();
  const id = s(formData.get('id'), 40);
  const body = s(formData.get('body'), 5000);
  const status = s(formData.get('status'), 20);
  const p = await loadPiece(id);
  const allowed = ['pending', 'changes', 'accepted', 'declined'];
  const newStatus = allowed.includes(status) && status !== p.status ? status : '';
  if (!body && !newStatus) redirect(`/admin/${id}`);

  if (newStatus) {
    await db().from('pieces').update({ status: newStatus }).eq('id', id);
    await db().from('messages').insert({ piece_id: id, sender: 'system', body: `Status: ${STATUS_LABELS[newStatus]}` });
  }
  if (body) await db().from('messages').insert({ piece_id: id, sender: 'editor', body });

  await sendMail({
    to: p.writer.email,
    replyTo: EDITOR_EMAIL(),
    subject: `Update on "${p.title}"`,
    text:
      `Hi ${p.writer.name},\n\nOur editors have an update on "${p.title}".\n\n` +
      (newStatus ? `Status: ${STATUS_LABELS[newStatus]}\n\n` : '') +
      (body ? `${body}\n\n` : '') +
      `View the conversation and reply here:\n${statusLink(p)}\n\n— Editorial team, Voices of Young Policy Makers India`,
  });
  revalidatePath(`/admin/${id}`);
  redirect(`/admin/${id}?sent=1`);
}

/** Save edits to the piece and the writer's public profile. */
export async function saveEdits(formData) {
  await requireAdmin();
  const id = s(formData.get('id'), 40);
  const p = await loadPiece(id);
  const section = s(formData.get('section'), 40);
  const update = {
    title: s(formData.get('title'), 160) || p.title,
    dek: s(formData.get('dek'), 240) || null,
    section: SECTIONS.some((x) => x.slug === section) ? section : p.section,
    // Editor HTML is cleaned before saving; if anything goes wrong the existing text is kept.
    content: toStoredContent(s(formData.get('content'), 200000)) || p.content,
    image_credit: s(formData.get('image_credit'), 160) || null,
  };
  await db().from('pieces').update(update).eq('id', id);
  await db()
    .from('writers')
    .update({
      name: s(formData.get('writer_name'), 80) || p.writer.name,
      city: s(formData.get('writer_city'), 60) || null,
      bio: s(formData.get('writer_bio'), 300) || null,
    })
    .eq('id', p.writer.id);
  if (p.status === 'published') refreshPublic(p.slug, p.writer.slug);
  redirect(`/admin/${id}?saved=1`);
}

export async function publish(formData) {
  await requireAdmin();
  const id = s(formData.get('id'), 40);
  const p = await loadPiece(id);
  const slug = p.slug || `${slugify(p.title)}-${crypto.randomBytes(2).toString('hex')}`;
  await db().from('pieces').update({ status: 'published', slug, published_at: p.published_at || new Date().toISOString() }).eq('id', id);
  const link = siteUrl(`/article/${slug}`);
  await db().from('messages').insert({ piece_id: id, sender: 'system', body: `Published: ${link}` });
  await sendMail({
    to: p.writer.email,
    replyTo: EDITOR_EMAIL(),
    subject: 'Your piece is live!',
    text: `Hi ${p.writer.name},\n\n"${p.title}" is now published:\n${link}\n\nShare it with your friends. Thank you for writing with us!\n\n— Editorial team, Voices of Young Policy Makers India`,
  });
  refreshPublic(slug, p.writer.slug);
  redirect(`/admin/${id}?published=1`);
}

export async function unpublish(formData) {
  await requireAdmin();
  const id = s(formData.get('id'), 40);
  const p = await loadPiece(id);
  await db().from('pieces').update({ status: 'accepted', is_lead: false }).eq('id', id);
  await db().from('messages').insert({ piece_id: id, sender: 'system', body: 'Unpublished by the editors.' });
  refreshPublic(p.slug, p.writer.slug);
  redirect(`/admin/${id}`);
}

export async function makeLead(formData) {
  await requireAdmin();
  const id = s(formData.get('id'), 40);
  const p = await loadPiece(id);
  await db().from('pieces').update({ is_lead: false }).eq('is_lead', true);
  await db().from('pieces').update({ is_lead: true }).eq('id', id);
  refreshPublic(p.slug, p.writer.slug);
  redirect(`/admin/${id}?lead=1`);
}

export async function removePiece(formData) {
  await requireAdmin();
  const id = s(formData.get('id'), 40);
  if (s(formData.get('confirm'), 10) !== 'DELETE') redirect(`/admin/${id}?confirm=1`);
  const p = await loadPiece(id);
  const paths = (p.images || []).map((u) => u.split('/images/')[1]).filter(Boolean);
  if (paths.length) await db().storage.from('images').remove(paths);
  await db().from('pieces').delete().eq('id', id);
  refreshPublic(p.slug, p.writer.slug);
  redirect('/admin?deleted=1');
}
