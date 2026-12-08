export const metadata = { title: 'Privacy policy' };

export default function Privacy() {
  const email = process.env.EDITOR_EMAIL || 'voicesofyoungpolicymakersindia@gmail.com';
  return (
    <main className="page wrap narrow static">
      <div className="pagehead"><h1>Privacy policy</h1><p>Plain-language summary of what we collect and why.</p></div>
      <h2>Writers</h2>
      <p>When you submit a piece we collect your name, email, age, city, bio, your piece and any images. We use your email only to reply about your piece. Your name, city and bio appear with published pieces. Your age and email are never published.</p>
      <h2>Newsletter</h2>
      <p>If you subscribe, we store your email to send you the weekly brief. Every email has an unsubscribe link, or you can email us to be removed.</p>
      <h2>Payments</h2>
      <p>Membership payments are handled by Razorpay. We never see or store your card or bank details.</p>
      <h2>What we don&apos;t do</h2>
      <p>We never ask for passwords, never sell or share your data, and don&apos;t use advertising trackers.</p>
      <h2>Your rights</h2>
      <p>To see, correct or delete your data, email <a href={`mailto:${email}`} style={{ textDecoration: 'underline' }}>{email}</a>.</p>
    </main>
  );
}
