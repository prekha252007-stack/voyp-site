import Link from 'next/link';
import Subscribe from './Subscribe';

export default function MemberBoxes() {
  return (
    <section className="duo" id="member">
      <div className="box">
        <h3>The weekly brief</h3>
        <p>The best pieces from young writers, in your inbox every Sunday. Free.</p>
        <Subscribe />
      </div>
      <div className="box soft">
        <h3>Become a member — ₹200 a year</h3>
        <p>Keep an independent platform for young voices running. Members get early access to new pieces and a member-only monthly discussion.</p>
        <Link href="/membership" className="btn btn-accent" style={{ alignSelf: 'flex-start' }}>Join with UPI or card</Link>
      </div>
    </section>
  );
}
