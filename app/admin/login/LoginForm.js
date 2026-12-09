'use client';
import { useActionState } from 'react';
import { sendLoginLink, login } from '../actions';

function EmailLink({ expired }) {
  const [state, action, pending] = useActionState(sendLoginLink, null);
  if (state?.sent) {
    return (
      <div className="notice">
        <strong>Check your inbox.</strong> If <strong>{state.email}</strong> is on the editorial team, we&apos;ve sent a sign-in
        link to it. The link works for 1 hour. Check spam if you don&apos;t see it.
      </div>
    );
  }
  return (
    <form action={action}>
      {expired && <div className="error">That sign-in link has expired or isn&apos;t valid. Please ask for a new one.</div>}
      {state?.error && <div className="error">{state.error}</div>}
      <div className="field">
        <label htmlFor="email">Your email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
        <small>We&apos;ll email a sign-in link to team members.</small>
      </div>
      <button className="btn btn-ink" disabled={pending}>{pending ? 'Sending…' : 'Email me a sign-in link'}</button>
    </form>
  );
}

function OwnerPassword() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action}>
      {state?.error && <div className="error">{state.error}</div>}
      <div className="field">
        <label htmlFor="password">Owner password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <button className="btn btn-light" disabled={pending}>{pending ? 'Signing in…' : 'Sign in as owner'}</button>
    </form>
  );
}

/** Backup ways to sign in. When Google sign-in is on, these sit folded away under "Other ways". */
export default function LoginForm({ expired, collapsed }) {
  if (!collapsed) {
    return (
      <>
        <EmailLink expired={expired} />
        <details style={{ marginTop: 36 }}>
          <summary className="meta" style={{ cursor: 'pointer' }}>Owner backup sign-in (password)</summary>
          <div style={{ marginTop: 14 }}><OwnerPassword /></div>
        </details>
      </>
    );
  }
  return (
    <details style={{ marginTop: 36 }} open={expired}>
      <summary className="meta" style={{ cursor: 'pointer' }}>Other ways to sign in</summary>
      <div style={{ marginTop: 16 }}><EmailLink expired={expired} /></div>
      <div style={{ marginTop: 28 }}><OwnerPassword /></div>
    </details>
  );
}
