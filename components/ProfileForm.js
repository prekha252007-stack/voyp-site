'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { initials } from '@/lib/util';

/** Resize a photo in the browser (max 800px, JPEG) so uploads are quick on mobile data. */
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}

/**
 * Public profile editor, used by writers (from their private status link) and by editors (in the dashboard).
 * `fields` chooses which boxes to show; `hidden` adds fields like the writer's private link details.
 */
export default function ProfileForm({ endpoint, hidden = {}, initial = {}, fields = ['bio'], publicNote }) {
  const [preview, setPreview] = useState(initial.photo_url || '');
  const [file, setFile] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const router = useRouter();

  async function onPick(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      setMsg({ error: 'Please choose a JPG, PNG or WebP picture.' });
      return;
    }
    try {
      const small = await shrink(f);
      setFile(small);
      setRemovePhoto(false);
      setPreview(URL.createObjectURL(small));
      setMsg(null);
    } catch {
      setMsg({ error: "Couldn't read that picture. Try another one." });
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const fd = new FormData(e.currentTarget);
    if (file) fd.set('photo', file);
    if (removePhoto) fd.set('removePhoto', '1');
    try {
      const r = await fetch(endpoint, { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not save. Please try again.');
      setMsg({ ok: j.message || 'Profile saved.' });
      setFile(null);
      router.refresh();
    } catch (err) {
      setMsg({ error: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {msg?.ok && <div className="notice">{msg.ok}</div>}
      {msg?.error && <div className="error">{msg.error}</div>}

      <div className="field">
        <span style={{ fontWeight: 600, fontSize: 14 }}>Profile photo</span>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {preview && !removePhoto ? (
            <img src={preview} alt="" className="avatar lg" />
          ) : (
            <div className="avatar lg" aria-hidden="true">{initials(initial.name)}</div>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <label className="btn btn-light btn-sm" style={{ cursor: 'pointer' }}>
              {preview && !removePhoto ? 'Change photo' : 'Upload photo'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="sr" />
            </label>
            {preview && !removePhoto && (
              <button type="button" className="btn btn-light btn-sm" onClick={() => { setRemovePhoto(true); setFile(null); }}>
                Remove photo
              </button>
            )}
          </div>
        </div>
        <small>A clear photo of you, or any image you&apos;d like as your profile picture. JPG, PNG or WebP.</small>
      </div>

      {fields.includes('name') && (
        <div className="field"><label htmlFor="pf-name">Name</label><input id="pf-name" name="name" type="text" maxLength={80} defaultValue={initial.name || ''} /></div>
      )}
      {fields.includes('title') && (
        <div className="field">
          <label htmlFor="pf-title">Role</label>
          <input id="pf-title" name="title" type="text" maxLength={80} defaultValue={initial.title || ''} placeholder="e.g. Editor, Law & Justice" />
        </div>
      )}
      {fields.includes('city') && (
        <div className="field"><label htmlFor="pf-city">City / State</label><input id="pf-city" name="city" type="text" maxLength={60} defaultValue={initial.city || ''} /></div>
      )}
      {fields.includes('bio') && (
        <div className="field">
          <label htmlFor="pf-bio">About you</label>
          <textarea id="pf-bio" name="bio" rows={3} maxLength={300} defaultValue={initial.bio || ''} placeholder="A line or two: what you study or do, and what you write about." />
          <small>Up to 300 characters.</small>
        </div>
      )}
      {fields.includes('show_public') && (
        <label className="check">
          <input type="checkbox" name="show_public" defaultChecked={initial.show_public !== false} />
          <span>Show me in &quot;Editorial team&quot; on the About page</span>
        </label>
      )}
      {publicNote && <p className="meta" style={{ marginTop: 0 }}>{publicNote}</p>}

      <button className="btn btn-ink" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  );
}
