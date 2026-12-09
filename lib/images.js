import 'server-only';
import crypto from 'crypto';
import { db } from './db';

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

/** Checks the file's real contents (not just its name) are a JPG, PNG or WebP picture. */
export function imageKind(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: 'png', type: 'image/png' };
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

/** Saves a profile photo and returns its public address, or { error }. */
export async function saveProfilePhoto(file, folder) {
  if (!file || typeof file !== 'object' || !file.size) return { url: null };
  if (file.size > MAX_PHOTO_BYTES) return { error: 'That photo is too large (max 2 MB).' };
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = imageKind(buf);
  if (!kind) return { error: 'Photos must be JPG, PNG or WebP pictures.' };
  const path = `profiles/${folder}/${crypto.randomBytes(8).toString('hex')}.${kind.ext}`;
  const { error } = await db().storage.from('images').upload(path, buf, { contentType: kind.type, upsert: false });
  if (error) return { error: 'Could not upload the photo. Please try again.' };
  return { url: db().storage.from('images').getPublicUrl(path).data.publicUrl };
}

/** Deletes an old profile photo we stored (ignores anything that isn't ours). */
export async function removeStoredPhoto(url) {
  const path = String(url || '').split('/images/')[1];
  if (path && path.startsWith('profiles/')) await db().storage.from('images').remove([path]);
}
