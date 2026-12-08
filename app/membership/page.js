export const metadata = { title: 'Membership' };

export default function Membership() {
  const pay = process.env.NEXT_PUBLIC_RAZORPAY_URL;
  return (
    <main className="page wrap narrow static">
      <div className="pagehead">
        <div className="kicker">Support young voices</div>
        <h1>Become a member — ₹200 a year</h1>
        <p>Voices of Young Policy Makers India is independent and run by students. Membership keeps the platform running.</p>
      </div>
      <h2>What you get</h2>
      <ul>
        <li>Early access to new pieces</li>
        <li>A member-only monthly discussion with writers and editors</li>
        <li>Your name on our supporters page (optional)</li>
      </ul>
      <div className="box soft" style={{ marginTop: 28 }}>
        {pay ? (
          <>
            <h3>Pay with UPI, card or net banking</h3>
            <p>You&apos;ll be taken to our secure Razorpay payment page.</p>
            <a href={pay} className="btn btn-accent" style={{ alignSelf: 'flex-start' }} target="_blank" rel="noopener noreferrer">Pay ₹200</a>
          </>
        ) : (
          <>
            <h3>Memberships open soon</h3>
            <p>We&apos;re setting up payments. Subscribe to the free weekly brief on the homepage and we&apos;ll tell you when memberships open.</p>
          </>
        )}
      </div>
    </main>
  );
}
