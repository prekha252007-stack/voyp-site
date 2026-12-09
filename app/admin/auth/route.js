import { NextResponse } from 'next/server';
import { readLoginToken, roleFor, setSession } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Opened from the sign-in email. Checks the link, then signs the person in. */
export async function GET(req) {
  const url = new URL(req.url);
  const data = readLoginToken(url.searchParams.get('t'));
  const role = data ? await roleFor(data.e) : null;
  if (!data || !role) {
    return NextResponse.redirect(new URL('/admin/login?expired=1', url));
  }
  await setSession(data.e);
  return NextResponse.redirect(new URL('/admin', url));
}
