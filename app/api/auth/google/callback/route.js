import { NextResponse } from 'next/server';
import { unpack, roleFor, setSession } from '@/lib/auth';
import { googleEnabled, emailFromCode } from '@/lib/google';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Google sends the person back here after they choose their account. */
export async function GET(req) {
  const url = new URL(req.url);
  const back = (q) => {
    const res = NextResponse.redirect(new URL(`/admin/login?${q}`, url));
    res.cookies.delete('voyp_oauth');
    return res;
  };
  if (!googleEnabled()) return back('google=off');
  if (url.searchParams.get('error')) return back('google=cancelled');

  const state = unpack('oauth', url.searchParams.get('state'));
  const nonce = req.cookies.get('voyp_oauth')?.value;
  if (!state || !nonce || state.n !== nonce) return back('google=expired');

  const email = await emailFromCode(url.searchParams.get('code') || '');
  if (!email) return back('google=failed');

  const role = await roleFor(email);
  if (!role) return back(`google=notteam&who=${encodeURIComponent(email)}`);

  await setSession(email);
  const res = NextResponse.redirect(new URL('/admin', url));
  res.cookies.delete('voyp_oauth');
  return res;
}
