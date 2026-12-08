'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReplyForm({ id, t }) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const router = useRouter();

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, t, body }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not send. Please try again.');
      setBody('');
      setSent(true);
      router.refresh();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {sent && <div className="notice">Your message has been sent to the editors.</div>}
      {err && <div className="error">{err}</div>}
      <div className="field">
        <label htmlFor="reply">Message the editors</label>
        <textarea id="reply" rows={5} required maxLength={5000} value={body} onChange={(e) => { setBody(e.target.value); setSent(false); }} />
      </div>
      <button className="btn btn-ink" disabled={busy || !body.trim()}>{busy ? 'Sending…' : 'Send'}</button>
    </form>
  );
}
