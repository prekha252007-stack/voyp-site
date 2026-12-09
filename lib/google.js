import 'server-only';
import { siteUrl } from './config';

/** Google sign-in is switched on when both of these are set in Vercel. */
export function googleEnabled() {
  return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function googleRedirectUri() {
  return siteUrl('/api/auth/google/callback');
}

export function googleAuthUrl(state) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: googleRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
    access_type: 'online',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

/**
 * Swap the one-time code from Google for the signed-in person's email.
 * The ID token comes straight from Google's token endpoint over HTTPS, so its contents can be trusted;
 * we still check who it was issued for, that it hasn't expired and that Google verified the email.
 */
export async function emailFromCode(code) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: googleRedirectUri(),
      grant_type: 'authorization_code',
    }),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const { id_token: idToken } = await res.json();
  if (!idToken) return null;
  let claims;
  try {
    claims = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString());
  } catch {
    return null;
  }
  const issuerOk = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
  if (!issuerOk || claims.aud !== process.env.GOOGLE_CLIENT_ID) return null;
  if (!claims.exp || claims.exp * 1000 < Date.now()) return null;
  if (!claims.email || claims.email_verified !== true) return null;
  return String(claims.email).toLowerCase();
}
