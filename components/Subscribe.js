'use client';
import { useState } from 'react';

export default function Subscribe() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle | busy | done | error
  const [msg, setMsg] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setState('busy');
    try {
      const r = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Something went wrong');
      setState('done');
    } catch (err) {
      setMsg(err.message);
      setState('error');
    }
  }

  if (state === 'done') return <div className="notice">You&apos;re subscribed. Look out for the weekly brief on Sunday.</div>;

  return (
    <form className="inline-form" onSubmit={onSubmit}>
      <label htmlFor="nl-email" className="sr">Email address</label>
      <input id="nl-email" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn btn-ink" disabled={state === 'busy'}>{state === 'busy' ? 'Subscribing…' : 'Subscribe'}</button>
      {state === 'error' && <div className="error" style={{ width: '100%', margin: 0 }}>{msg}</div>}
    </form>
  );
}
