import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SECTIONS } from '@/lib/config';
import { getPublishedBySection } from '@/lib/db';
import { Card } from '@/components/Cards';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = SECTIONS.find((x) => x.slug === slug);
  return { title: s ? s.name : 'Section' };
}

export default async function SectionPage({ params }) {
  const { slug } = await params;
  const section = SECTIONS.find((x) => x.slug === slug);
  if (!section) notFound();
  const items = await getPublishedBySection(slug);

  return (
    <main className="page wrap">
      <div className="pagehead">
        <div className="kicker">Section</div>
        <h1>{section.name}</h1>
      </div>
      {items.length ? (
        <div className="grid">{items.map((p) => <Card key={p.id} p={p} showSection={false} />)}</div>
      ) : (
        <div className="box">
          <h3>Nothing here yet</h3>
          <p>No {section.name} pieces have been published so far. Have something to say?</p>
          <Link href="/submit" className="btn btn-accent" style={{ alignSelf: 'flex-start' }}>Write the first one</Link>
        </div>
      )}
    </main>
  );
}
