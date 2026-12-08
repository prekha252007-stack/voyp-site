'use client';
import { useState } from 'react';
import { MAX_AGE, MIN_WORDS, MAX_WORDS, MAX_IMAGES } from '@/lib/config';
import RichEditor from '@/components/RichEditor';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_ORIGINAL_MB = 15;

/** Resize a photo in the browser to max 1600px and re-encode as JPEG (keeps uploads small). */
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  let quality = 0.85;
  let blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
  while (blob && blob.size > 1.8 * 1024 * 1024 && quality > 0.5) {
    quality -= 0.1;
    blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', quality));
  }
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

function countWords(t) {
  return t.trim().split(/\s+/u).filter(Boolean).length;
}

export default function SubmitForm({ sections }) {
  const [images, setImages] = useState([]); // [{file, url}]
  const [imgError, setImgError] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState([]);
  const [done, setDone] = useState(false);

  const words = countWords(content);

  async function onPick(e) {
    setImgError('');
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (images.length + picked.length > MAX_IMAGES) {
      setImgError(`You can add at most ${MAX_IMAGES} images.`);
      return;
    }
    const next = [];
    for (const f of picked) {
      if (!ALLOWED.includes(f.type)) {
        setImgError(`"${f.name}" must be a JPG, PNG or WebP picture.`);
        return;
      }
      if (f.size > MAX_ORIGINAL_MB * 1024 * 1024) {
        setImgError(`"${f.name}" is larger than ${MAX_ORIGINAL_MB} MB.`);
        return;
      }
      try {
        const small = await shrink(f);
        next.push({ file: small, url: URL.createObjectURL(small) });
      } catch {
        setImgError(`Couldn't read "${f.name}". Try a different picture.`);
        return;
      }
    }
    setImages((cur) => [...cur, ...next]);
  }

  function removeImage(i) {
    setImages((cur) => cur.filter((_, j) => j !== i));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrors([]);
    if (words < MIN_WORDS || words > MAX_WORDS) {
      setErrors([`Your piece should be ${MIN_WORDS}–${MAX_WORDS} words (it is ${words}).`]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.delete('pick');
    images.forEach((im) => fd.append('images', im.file));
    setBusy(true);
    try {
      const r = await fetch('/api/submit', { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErrors(j.errors || ['Something went wrong. Please try again.']);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrors(['Could not reach the server. Check your connection and try again.']);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="notice">
        <strong>Thank you!</strong> Your piece has been received. We&apos;ve emailed you a private link where you can follow its
        status and talk to our editors. Check your spam folder if you don&apos;t see it within a few minutes.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate={false}>
      {errors.length > 0 && (
        <div className="error" role="alert">
          <ul style={{ margin: 0, paddingLeft: 18 }}>{errors.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}

      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="sr" aria-hidden="true" />

      <h2 className="serif" style={{ fontSize: 24, margin: '0 0 16px' }}>About you</h2>
      <div className="row2">
        <div className="field">
          <label htmlFor="name">Full name *</label>
          <input id="name" name="name" type="text" required maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="email">Email *</label>
          <input id="email" name="email" type="email" required maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor="age">Age *</label>
          <input id="age" name="age" type="number" min={1} max={MAX_AGE} required />
          <small>Open to writers aged {MAX_AGE} or under. Not published.</small>
        </div>
        <div className="field">
          <label htmlFor="city">City / State</label>
          <input id="city" name="city" type="text" maxLength={60} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="bio">Short bio (shown under your piece)</label>
        <textarea id="bio" name="bio" rows={2} maxLength={300} placeholder="e.g. Second-year law student at … who writes on criminal justice." />
      </div>

      <h2 className="serif" style={{ fontSize: 24, margin: '28px 0 16px' }}>Your piece</h2>
      <div className="field">
        <label htmlFor="title">Title *</label>
        <input id="title" name="title" type="text" required maxLength={160} />
      </div>
      <div className="field">
        <label htmlFor="dek">One-line summary</label>
        <input id="dek" name="dek" type="text" maxLength={240} placeholder="What's your argument, in one sentence?" />
      </div>
      <div className="field">
        <label htmlFor="section">Section *</label>
        <select id="section" name="section" required defaultValue="">
          <option value="" disabled>Choose a section</option>
          {sections.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label id="content-label">Your piece * ({MIN_WORDS}–{MAX_WORDS} words)</label>
        <RichEditor name="content" placeholder="Write or paste your piece here. Use the toolbar for headings, quotes, lists, links and citations." onChange={({ text }) => setContent(text)} />
        <small style={{ color: words && (words < MIN_WORDS || words > MAX_WORDS) ? '#c62828' : undefined }}>
          {words} words. Use <strong>[1] Cite</strong> to add a numbered source (law, judgment, report or data) — it goes into a References list at the end automatically.
        </small>
      </div>

      <div className="field">
        <label htmlFor="pick">Images (optional, up to {MAX_IMAGES})</label>
        <input id="pick" name="pick" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onPick} disabled={images.length >= MAX_IMAGES} />
        <small>JPG, PNG or WebP. The first image becomes the cover. Use your own photos or ones you have permission to use.</small>
        {imgError && <div className="error" style={{ margin: '6px 0 0' }}>{imgError}</div>}
        {images.length > 0 && (
          <div className="thumbs">
            {images.map((im, i) => (
              <figure key={im.url}>
                <img src={im.url} alt={`Selected image ${i + 1}`} />
                <figcaption>
                  {i === 0 ? 'Cover image' : 'Image 2'} ·{' '}
                  <button type="button" onClick={() => removeImage(i)} style={{ background: 'none', border: 0, color: 'var(--accent)', cursor: 'pointer', padding: 0 }}>Remove</button>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
      {images.length > 0 && (
        <>
          <div className="field">
            <label htmlFor="credit">Image credits *</label>
            <input id="credit" name="credit" type="text" required maxLength={160} placeholder='e.g. "Photo: author" or "Photo: Name / Source"' />
          </div>
          <label className="check"><input type="checkbox" name="rights" required /> I took these images myself or have permission to use them.</label>
        </>
      )}

      <div className="field">
        <label htmlFor="note">Note to the editors (optional)</label>
        <textarea id="note" name="note" rows={3} maxLength={2000} />
      </div>

      <label className="check">
        <input type="checkbox" name="agree" required />
        <span>I confirm this is my original work, the facts are accurate to the best of my knowledge, it does not defame anyone, and I give Voices of Young Policy Makers India permission to edit and publish it. I keep my copyright. *</span>
      </label>

      <button className="btn btn-accent" disabled={busy} style={{ marginTop: 8 }}>{busy ? 'Sending…' : 'Submit my piece'}</button>
    </form>
  );
}
