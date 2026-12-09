import { notFound } from 'next/navigation';
import Avatar from '@/components/Avatar';
import { getWriter } from '@/lib/db';
import { initials } from '@/lib/util';
import { Card } from '@/components/Cards';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const w = await getWriter(slug);
  return { title: w ? w.name : 'Writer' };
}

export default async function WriterPage({ params }) {
  const { slug } = await params;
  const w = await getWriter(slug);
  if (!w) notFound();
  const pieces = w.pieces.map((p) => ({ ...p, writer: w }));

  return (
    <main className="page wrap">
      <div className="pagehead" style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <Avatar name={w.name} src={w.photo_url} size="lg" />
        <div style={{ flex: '1 1 300px' }}>
          <h1 style={{ marginBottom: 4 }}>{w.name}</h1>
          {w.city && <div className="meta">{w.city}</div>}
          {w.bio && <p style={{ marginTop: 8 }}>{w.bio}</p>}
        </div>
      </div>
      <div className="sechead"><h2>{pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'}</h2></div>
      <div className="grid">{pieces.map((p) => <Card key={p.id} p={p} />)}</div>
    </main>
  );
}
