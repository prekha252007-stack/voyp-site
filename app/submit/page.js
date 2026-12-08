import Link from 'next/link';
import SubmitForm from './SubmitForm';
import { SECTIONS } from '@/lib/config';

export const metadata = { title: 'Write for us' };

export default function SubmitPage() {
  return (
    <main className="page wrap">
      <div className="narrow">
        <div className="pagehead">
          <div className="kicker">Write for VoYP</div>
          <h1>Submit your piece</h1>
          <p>
            Open to writers aged 30 and under. Our editors read every submission and reply by email. Please read the{' '}
            <Link href="/guidelines" style={{ textDecoration: 'underline' }}>writer guidelines</Link> first.
          </p>
        </div>
        <div className="box soft" style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 14 }}>
            <strong>Your privacy:</strong> we only use your email to reply about your piece. We never ask for passwords,
            never share your email, and never send spam. Your age is never published.
          </p>
        </div>
        <SubmitForm sections={SECTIONS} />
      </div>
    </main>
  );
}
