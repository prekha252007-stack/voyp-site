'use client';
import { useActionState } from 'react';
import { sendLoginLink, login } from '../actions';

export default function LoginForm({ expired }) {
  const [state, action, pending] = useActionState(sendLoginLink, null);
  const [pwState, pwAction, pwPending] = useActionState(login, null);

  if (state?.sent) {
    return (
      <div className="notice">
        <strong>Check your inbox.</strong> If <strong>{state.email}</strong> is on the editorial team, we&apos;ve sent a sign-in
        link to it. The link works for 15 minutes. Check spam if you don&apos;t see it.
      </div>
    );
  }

  return (
    <>
      {expired && <div className="error">That sign-in link has expired or isn&apos;t valid. Please ask for a new one.</div>}
      <form action={action}>
        {state?.error && <div className="error">{state.error}</div>}
        <div className="field">
          <label htmlFor="email">Your email</label>
          <input id="email" name="email" type="email" required autoComplete="email" />
          <small>Only the editorial team can sign in. We&apos;ll email you a one-time sign-in link.</small>
        </div>
        <button className="btn btn-ink" disabled={pending}>{pending ? 'Sending…' : 'Email me a sign-in link'}</button>
      </form>

      <details style={{ marginTop: 36 }}>
        <summary className="meta" style={{ cursor: 'pointer' }}>Owner backup sign-in (password)</summary>
        <form action={pwAction} style={{ marginTop: 14 }}>
          {pwState?.error && <div className="error">{pwState.error}</div>}
          <div className="field">
            <label htmlFor="password">Owner password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
          <button className="btn btn-light" disabled={pwPending}>{pwPending ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </details>
    </>
  );
}
