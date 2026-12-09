import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { pack } from '@/lib/auth';
import { googleEnabled, googleAuthUrl } from '@/lib/google';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** "Sign in with Google" button goes here, then on to Google's account chooser. */
export async function GET(req) {
  if (!googleEnabled()) return NextResponse.redirect(new URL('/admin/login', req.url));
  const nonce = crypto.randomBytes(16).toString('base64url');
  const state = pack('oauth', { n: nonce, exp: Date.now() + 10 * 60e3 });
  const res = NextResponse.redirect(googleAuthUrl(state));
  // Ties the reply from Google to this browser, so a sign-in can't be started from someone else's link.
  res.cookies.set('voyp_oauth', nonce, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 600,
  });
  return res;
}
