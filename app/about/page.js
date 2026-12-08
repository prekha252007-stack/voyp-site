import Link from 'next/link';

export const metadata = { title: 'About us' };

export default function About() {
  const email = process.env.EDITOR_EMAIL || 'voicesofyoungpolicymakersindia@gmail.com';
  return (
    <main className="page wrap narrow static">
      <div className="pagehead">
        <h1>About us</h1>
        <p>India&apos;s policies, argued by the people who&apos;ll live with them.</p>
      </div>
      <p>
        Voices of Young Policymakers is a platform for writers aged 30 and under to publish opinion and analysis on politics,
        law and public policy in India. We believe young people should be part of the conversation about the laws and policies
        that shape their future, not just the subject of it.
      </p>
      <p>
        Every piece is reviewed by our editors before it is published. We check facts and sources, work with writers on edits,
        and publish under the writer&apos;s own name. Writers keep their copyright.
      </p>
      <h2>Who we are</h2>
      <p>[Add your names, what you study, and why you started this. Readers trust a platform more when they know who runs it.]</p>
      <h2 id="contact">Contact</h2>
      <p>Email us at <a href={`mailto:${email}`} style={{ textDecoration: 'underline' }}>{email}</a>.</p>
      <p><Link href="/submit" className="btn btn-accent">Write for us</Link></p>
    </main>
  );
}
