import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { saveProfilePhoto, removeStoredPhoto } from '@/lib/images';

export const runtime = 'nodejs';

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const SETUP_MSG = 'Profiles are not switched on yet. The owner needs to run the "Profiles" SQL step in Supabase (see SETUP.md).';

/** The signed-in editor or owner updates their own public profile. */
export async function POST(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 });
  const d = db();
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'That photo is too large.' }, { status: 413 });

  const { data: current, error: readErr } = await d.from('editors').select('*').eq('email', session.email).maybeSingle();
  if (readErr) return NextResponse.json({ error: SETUP_MSG }, { status: 500 });

  const row = {
    email: session.email,
    name: str(fd.get('name'), 80) || current?.name || null,
    title: str(fd.get('title'), 80) || null,
    bio: str(fd.get('bio'), 300) || null,
    show_public: fd.get('show_public') === 'on',
  };
  const photo = fd.get('photo');
  if (photo && typeof photo === 'object' && photo.size) {
    const up = await saveProfilePhoto(photo, `editors/${Buffer.from(session.email).toString('hex').slice(0, 24)}`);
    if (up.error) return NextResponse.json({ error: up.error }, { status: 400 });
    row.photo_url = up.url;
  } else if (fd.get('removePhoto')) {
    row.photo_url = null;
  }

  const { error } = await d.from('editors').upsert(row, { onConflict: 'email' });
  if (error) return NextResponse.json({ error: SETUP_MSG }, { status: 500 });
  if ('photo_url' in row && current?.photo_url && current.photo_url !== row.photo_url) await removeStoredPhoto(current.photo_url);

  revalidatePath('/about');
  return NextResponse.json({ ok: true, message: 'Profile saved.' });
}
