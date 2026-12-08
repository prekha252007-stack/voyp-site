import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page wrap narrow" style={{ textAlign: 'center', padding: '60px 0' }}>
      <h1 className="serif" style={{ fontSize: 36 }}>Page not found</h1>
      <p className="meta" style={{ fontSize: 16 }}>The page you were looking for doesn&apos;t exist or has moved.</p>
      <p style={{ marginTop: 24 }}><Link href="/" className="btn btn-ink">Back to the homepage</Link></p>
    </main>
  );
}
