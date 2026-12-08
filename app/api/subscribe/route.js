import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function POST(req) {
  const d = db();
  if (!d) return NextResponse.json({ error: 'Not configured yet.' }, { status: 503 });
  const { email } = await req.json().catch(() => ({}));
  const e = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 120) : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 });
  const { error } = await d.from('subscribers').upsert({ email: e }, { onConflict: 'email', ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: 'Could not subscribe. Please try again.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
