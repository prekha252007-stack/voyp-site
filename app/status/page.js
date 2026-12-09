import Link from 'next/link';
import { getPieceForWriter } from '@/lib/db';
import { STATUS_LABELS } from '@/lib/config';
import Messages from '@/components/Messages';
import ReplyForm from './ReplyForm';
import ProfileForm from '@/components/ProfileForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Submission status', robots: { index: false, follow: false } };

export default async function StatusPage({ searchParams }) {
  const { id, t } = await searchParams;
  const p = await getPieceForWriter(id, t);

  if (!p) {
    return (
      <main className="page wrap narrow">
        <div className="pagehead"><h1>Link not valid</h1><p>Please use the link from your confirmation email.</p></div>
      </main>
    );
  }

  return (
    <main className="page wrap narrow">
      <div className="pagehead">
        <div className="kicker">Your submission</div>
        <h1>{p.title}</h1>
        <p>
          Status: <strong>{STATUS_LABELS[p.status] || p.status}</strong>
          {p.status === 'published' && p.slug && (
            <> — <Link href={`/article/${p.slug}`} style={{ textDecoration: 'underline' }}>read it live</Link></>
          )}
        </p>
      </div>
      {p.images?.length > 0 && (
        <div className="thumbs" style={{ marginBottom: 12 }}>
          {p.images.map((src, i) => (
            <figure key={src}><img src={src} alt="" /><figcaption>{i === 0 ? 'Cover image' : 'Image 2'}</figcaption></figure>
          ))}
        </div>
      )}
      <h2 className="serif" style={{ fontSize: 22, margin: '20px 0 0' }}>Conversation with the editors</h2>
      <Messages messages={p.messages} viewer="writer" writerName={p.writer?.name} />
      {p.status !== 'declined' && <ReplyForm id={p.id} t={t} />}

      <h2 className="serif" style={{ fontSize: 22, margin: '40px 0 6px' }}>Your public profile</h2>
      <p className="meta" style={{ marginTop: 0 }}>
        Shown with your published pieces and on your writer page. Your email and age are never shown.
      </p>
      <div className="panel">
        <ProfileForm
          endpoint="/api/profile"
          hidden={{ id: p.id, t }}
          initial={{ name: p.writer?.name, city: p.writer?.city, bio: p.writer?.bio, photo_url: p.writer?.photo_url }}
          fields={['city', 'bio']}
          publicNote="To change the name shown on your pieces, message the editors above."
        />
      </div>
    </main>
  );
}
