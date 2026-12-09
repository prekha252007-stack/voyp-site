import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db, safeEqual } from '@/lib/db';
import { saveProfilePhoto, removeStoredPhoto } from '@/lib/images';

export const runtime = 'nodejs';

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const NO_COLUMN = 'Photos are not switched on yet. Your text was saved; ask the editors to run the profile-photo setup step.';

/** Writers update their public profile (photo, city, bio) using the private link from their email. */
export async function POST(req) {
  const d = db();
  if (!d) return NextResponse.json({ error: 'Not configured.' }, { status: 503 });
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'That photo is too large.' }, { status: 413 });

  const { data: piece } = await d.from('pieces').select('id,token,writer_id').eq('id', str(fd.get('id'), 40)).maybeSingle();
  if (!piece || !safeEqual(piece.token, str(fd.get('t'), 200))) {
    return NextResponse.json({ error: 'This link is not valid.' }, { status: 403 });
  }

  const update = { city: str(fd.get('city'), 60) || null, bio: str(fd.get('bio'), 300) || null };
  const { data: writer } = await d.from('writers').select('*').eq('id', piece.writer_id).maybeSingle();
  const hasPhotoCol = writer && 'photo_url' in writer;

  let note = '';
  const photo = fd.get('photo');
  if (photo && typeof photo === 'object' && photo.size) {
    if (!hasPhotoCol) note = NO_COLUMN;
    else {
      const up = await saveProfilePhoto(photo, `writers/${piece.writer_id}`);
      if (up.error) return NextResponse.json({ error: up.error }, { status: 400 });
      update.photo_url = up.url;
    }
  } else if (fd.get('removePhoto') && hasPhotoCol) {
    update.photo_url = null;
  }

  const { error } = await d.from('writers').update(update).eq('id', piece.writer_id);
  if (error) return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 500 });
  if ('photo_url' in update && writer?.photo_url && writer.photo_url !== update.photo_url) await removeStoredPhoto(writer.photo_url);

  revalidatePath('/writers');
  if (writer?.slug) revalidatePath(`/writers/${writer.slug}`);
  return NextResponse.json({ ok: true, message: note || 'Profile saved. It will show on your public writer page within a minute.' });
}
