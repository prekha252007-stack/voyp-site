import Link from 'next/link';
import { getPublished } from '@/lib/db';
import { SECTIONS } from '@/lib/config';
import { LeadStory, LatestList, Card, OpinionCard, WriteCTA } from '@/components/Cards';
import MemberBoxes from '@/components/MemberBox';

export const revalidate = 60;

export default async function Home() {
  const all = await getPublished(60);

  if (!all.length) {
    return (
      <main className="page wrap stack">
        <section className="narrow" style={{ textAlign: 'center', padding: '40px 0' }}>
          <div className="kicker">Now open for submissions</div>
          <h1 className="serif" style={{ fontSize: 40, margin: '10px 0 14px' }}>India&apos;s policies, argued by the people who&apos;ll live with them.</h1>
          <p style={{ fontSize: 18, lineHeight: 1.55, color: 'var(--text)', margin: '0 0 24px' }}>
            Voices of Young Policy Makers India publishes opinion and analysis on politics and policy from writers aged 30 and
            under. Be among the first young voices published here.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/submit" className="btn btn-accent">Submit your piece</Link>
            <Link href="/guidelines" className="btn btn-light">Read the guidelines</Link>
          </div>
        </section>
        <WriteCTA />
        <MemberBoxes />
      </main>
    );
  }

  const lead = all.find((p) => p.is_lead) || all[0];
  const rest = all.filter((p) => p.id !== lead.id);
  const latest = rest.slice(0, 5);
  const opinions = rest.filter((p) => p.section === 'opinion').slice(0, 3);

  // One row per section that has pieces (opinion has its own band).
  const rows = SECTIONS.filter((s) => s.slug !== 'opinion')
    .map((s) => ({ ...s, items: rest.filter((p) => p.section === s.slug).slice(0, 4) }))
    .filter((s) => s.items.length);

  return (
    <main className="page wrap stack">
      <section className="lead">
        <LeadStory p={lead} />
        {latest.length > 0 && <LatestList items={latest} />}
      </section>

      {rows.slice(0, 2).map((s) => (
        <section key={s.slug}>
          <div className="sechead">
            <h2>{s.name}</h2>
            <Link href={`/section/${s.slug}`}>See all →</Link>
          </div>
          <div className="grid">{s.items.map((p) => <Card key={p.id} p={p} />)}</div>
        </section>
      ))}

      {opinions.length > 0 && (
        <section className="band">
          <div className="sechead">
            <h2>Opinion</h2>
            <Link href="/section/opinion">All opinions →</Link>
          </div>
          <div className="ogrid">{opinions.map((p) => <OpinionCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <WriteCTA />

      {rows.slice(2).map((s) => (
        <section key={s.slug}>
          <div className="sechead">
            <h2>{s.name}</h2>
            <Link href={`/section/${s.slug}`}>See all →</Link>
          </div>
          <div className="grid">{s.items.map((p) => <Card key={p.id} p={p} />)}</div>
        </section>
      ))}

      <MemberBoxes />
    </main>
  );
}
