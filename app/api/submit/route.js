import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendMail } from '@/lib/mail';
import { SECTIONS, MAX_AGE, MIN_WORDS, MAX_WORDS, MAX_IMAGES, MAX_IMAGE_BYTES, siteUrl, EDITOR_EMAIL } from '@/lib/config';
import { slugify, wordCount } from '@/lib/util';
import { toStoredContent } from '@/lib/richtext';

export const runtime = 'nodejs';

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function imageKind(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: 'png', type: 'image/png' };
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

export async function POST(req) {
  const d = db();
  if (!d) return NextResponse.json({ errors: ['The site is not connected to its database yet.'] }, { status: 503 });

  let fd;
  try {
    fd = await req.formData();
  } catch {
    return NextResponse.json({ errors: ['Your submission was too large. Try smaller images.'] }, { status: 413 });
  }

  // Honeypot: bots fill hidden fields, people don't.
  if (str(fd.get('website'), 100)) return NextResponse.json({ ok: true });

  const name = str(fd.get('name'), 80);
  const email = str(fd.get('email'), 120).toLowerCase();
  const age = parseInt(fd.get('age'), 10);
  const city = str(fd.get('city'), 60);
  const bio = str(fd.get('bio'), 300);
  const title = str(fd.get('title'), 160);
  const dek = str(fd.get('dek'), 240);
  const section = str(fd.get('section'), 40);
  // The editor sends HTML; keep only safe formatting. Plain text still works too.
  const content = toStoredContent(str(fd.get('content'), 200000));
  const note = str(fd.get('note'), 2000);
  const credit = str(fd.get('credit'), 160);
  const files = fd.getAll('images').filter((f) => f && typeof f === 'object' && f.size > 0);

  const errors = [];
  if (!name) errors.push('Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Please enter a valid email address.');
  if (!age || age < 1 || age > MAX_AGE) errors.push(`Voices of Young Policy Makers India publishes writers aged ${MAX_AGE} or under.`);
  if (!title) errors.push('Please add a title.');
  if (!SECTIONS.some((s) => s.slug === section)) errors.push('Please choose a section.');
  const words = wordCount(content);
  if (words < MIN_WORDS || words > MAX_WORDS) errors.push(`Your piece should be ${MIN_WORDS}–${MAX_WORDS} words (it is ${words}).`);
  if (!fd.get('agree')) errors.push('Please confirm the declaration.');
  if (files.length > MAX_IMAGES) errors.push(`You can upload at most ${MAX_IMAGES} images.`);
  if (files.length && !credit) errors.push('Please add image credits.');
  if (files.length && !fd.get('rights')) errors.push('Please confirm you have the right to use the images.');

  const buffers = [];
  for (const f of files.slice(0, MAX_IMAGES)) {
    if (f.size > MAX_IMAGE_BYTES) { errors.push('One of your images is too large.'); break; }
    const buf = Buffer.from(await f.arrayBuffer());
    const kind = imageKind(buf);
    if (!kind) { errors.push('Images must be JPG, PNG or WebP pictures.'); break; }
    buffers.push({ buf, ...kind });
  }
  if (errors.length) return NextResponse.json({ errors }, { status: 400 });

  // Simple flood protection: max 3 submissions per email per day.
  const since = new Date(Date.now() - 864e5).toISOString();
  const { data: existingWriter } = await d.from('writers').select('id').eq('email', email).maybeSingle();
  if (existingWriter) {
    const { count } = await d.from('pieces').select('id', { count: 'exact', head: true }).eq('writer_id', existingWriter.id).gte('created_at', since);
    if ((count || 0) >= 3) return NextResponse.json({ errors: ['You have sent 3 pieces today. Please wait before sending more.'] }, { status: 429 });
  }

  // Writer profile: created on first submission. Later edits to name/bio are made by editors.
  let writerId = existingWriter?.id;
  if (!writerId) {
    const slug = `${slugify(name)}-${crypto.randomBytes(2).toString('hex')}`;
    const { data: w, error } = await d.from('writers').insert({ email, name, slug, age, city: city || null, bio: bio || null }).select('id').single();
    if (error) return NextResponse.json({ errors: ['Could not save your details. Please try again.'] }, { status: 500 });
    writerId = w.id;
  } else {
    await d.from('writers').update({ age }).eq('id', writerId);
  }

  const token = crypto.randomBytes(24).toString('hex');
  const { data: piece, error: pe } = await d
    .from('pieces')
    .insert({ writer_id: writerId, title, dek: dek || null, section, content, image_credit: credit || null, token })
    .select('id')
    .single();
  if (pe) return NextResponse.json({ errors: ['Could not save your piece. Please try again.'] }, { status: 500 });

  // Upload images to storage.
  const urls = [];
  for (let i = 0; i < buffers.length; i++) {
    const { buf, ext, type } = buffers[i];
    const path = `${piece.id}/${i + 1}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const { error } = await d.storage.from('images').upload(path, buf, { contentType: type, upsert: false });
    if (!error) urls.push(d.storage.from('images').getPublicUrl(path).data.publicUrl);
  }
  if (urls.length) await d.from('pieces').update({ images: urls }).eq('id', piece.id);

  const msgs = [{ piece_id: piece.id, sender: 'system', body: 'Submission received.' }];
  if (urls.length < buffers.length) msgs.push({ piece_id: piece.id, sender: 'system', body: 'One or more images failed to upload.' });
  if (note) msgs.push({ piece_id: piece.id, sender: 'writer', body: note });
  await d.from('messages').insert(msgs);

  const statusLink = siteUrl(`/status?id=${piece.id}&t=${token}`);
  await sendMail({
    to: email,
    subject: `We received "${title}"`,
    replyTo: EDITOR_EMAIL(),
    text: `Hi ${name},\n\nThank you for submitting "${title}". Our editors will read it and get back to you.\n\nTrack its status and message the editors here (keep this link private):\n${statusLink}\n\n— Editorial team, Voices of Young Policy Makers India`,
  });
  await sendMail({
    to: EDITOR_EMAIL(),
    subject: `New submission: ${title}`,
    replyTo: email,
    text: `${name} (${age}${city ? ', ' + city : ''}) submitted "${title}" (${words} words, ${urls.length} image(s)).\n\nOpen it: ${siteUrl(`/admin/${piece.id}`)}\n${note ? `\nNote from the writer:\n${note}\n` : ''}`,
  });

  return NextResponse.json({ ok: true });
}
