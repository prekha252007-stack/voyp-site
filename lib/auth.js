import 'server-only';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from './db';

/*
 * Who can use the editor dashboard
 * - OWNER: the platform's own Gmail (OWNER_EMAIL, or EDITOR_EMAIL if not set). Sees everything,
 *   including subscribers and the team list, and is the only one who can delete submissions.
 * - EDITOR: emails the owner adds on the Team page. Can review, edit, message writers and publish.
 *   Cannot see subscribers or the team, and cannot delete.
 * Everyone else (the public, writers) cannot open the dashboard at all.
 *
 * Sign-in: "Sign in with Google" (main way). Backups: an emailed sign-in link (valid 60 minutes),
 * and ADMIN_PASSWORD for the owner only.
 */

export const SESSION_COOKIE = 'voyp_admin';
export const SESSION_MAX_AGE = 30 * 86400; // stay signed in for 30 days
const LINK_MINUTES = 60; // email sign-in links (backup method) work for an hour

export function ownerEmail() {
  return String(process.env.OWNER_EMAIL || process.env.EDITOR_EMAIL || '').trim().toLowerCase();
}

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is missing or too short');
  return s;
}

function sign(purpose, value) {
  return crypto.createHmac('sha256', secret()).update(`${purpose}:${value}`).digest('base64url');
}

export function pack(purpose, data) {
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${body}.${sign(purpose, body)}`;
}

export function unpack(purpose, token) {
  if (typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  let expected;
  try {
    expected = sign(purpose, body);
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

/** Role for an email right now: 'owner', 'editor' or null. */
export async function roleFor(email) {
  const e = String(email || '').trim().toLowerCase();
  if (!e) return null;
  if (e === ownerEmail()) return 'owner';
  const d = db();
  if (!d) return null;
  const { data, error } = await d.from('editors').select('email').eq('email', e).maybeSingle();
  if (error || !data) return null;
  return 'editor';
}

export function makeLoginToken(email) {
  return pack('login', { e: String(email).toLowerCase(), exp: Date.now() + LINK_MINUTES * 60e3 });
}

export function readLoginToken(token) {
  return unpack('login', token);
}

export function makeSessionValue(email) {
  return pack('session', { e: String(email).toLowerCase(), exp: Date.now() + SESSION_MAX_AGE * 1000 });
}

export async function setSession(email) {
  (await cookies()).set(SESSION_COOKIE, makeSessionValue(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

/** Signed-in person and their current role, or null. Roles are re-checked on every request,
 *  so removing someone from the team locks them out immediately. */
export async function getSession() {
  const data = unpack('session', (await cookies()).get(SESSION_COOKIE)?.value);
  if (!data?.e) return null;
  const role = await roleFor(data.e);
  return role ? { email: data.e, role } : null;
}

export async function requireAdmin() {
  const s = await getSession();
  if (!s) redirect('/admin/login');
  return s;
}

export async function requireOwner() {
  const s = await requireAdmin();
  if (s.role !== 'owner') redirect('/admin?denied=1');
  return s;
}

/** Owner's backup password (ADMIN_PASSWORD). */
export function checkPassword(input) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof input !== 'string') return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}
