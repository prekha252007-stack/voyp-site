import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { sectionName } from '@/lib/config';
import { initials, timeAgo, excerpt, readMinutes } from '@/lib/util';

export function Cover({ src, alt = '', className = 'cover', style }) {
  if (!src) return <div className={className + ' ph'} style={style} aria-hidden="true" />;
  return <img src={src} alt={alt} className={className} style={style} loading="lazy" />;
}

export function LeadStory({ p }) {
  return (
    <article>
      <Link href={`/article/${p.slug}`}>
        <Cover src={p.images?.[0]} alt={p.title} />
      </Link>
      <div className="kicker">{sectionName(p.section)} · Lead story</div>
      <h1><Link href={`/article/${p.slug}`}>{p.title}</Link></h1>
      <p>{p.dek || excerpt(p.content, 40)}</p>
      <div className="meta">
        By <Link href={`/writers/${p.writer?.slug}`}>{p.writer?.name}</Link> · {readMinutes(p.content)} min read
      </div>
    </article>
  );
}

export function LatestList({ items }) {
  return (
    <aside className="latest">
      <div className="label">Latest</div>
      {items.map((p) => (
        <Link key={p.id} href={`/article/${p.slug}`}>
          <span className="kicker">{sectionName(p.section)}</span>
          <span className="t">{p.title}</span>
          <span className="m">{p.writer?.name} · {timeAgo(p.published_at)}</span>
        </Link>
      ))}
    </aside>
  );
}

export function Card({ p, showSection = true }) {
  return (
    <Link href={`/article/${p.slug}`} className="card">
      <Cover src={p.images?.[0]} alt="" />
      {showSection && <span className="kicker">{sectionName(p.section)}</span>}
      <span className="t">{p.title}</span>
      <span className="m">{p.writer?.name}{p.writer?.city ? `, ${p.writer.city}` : ''}</span>
    </Link>
  );
}

export function OpinionCard({ p }) {
  return (
    <Link href={`/article/${p.slug}`} className="ocard">
      <div className="who">
        <Avatar name={p.writer?.name} src={p.writer?.photo_url} />
        <div>
          <div className="n">{p.writer?.name}</div>
          <div className="c">{p.writer?.city || 'Contributor'}</div>
        </div>
      </div>
      <span className="t">{p.title}</span>
    </Link>
  );
}

export function WriteCTA() {
  return (
    <section className="cta" id="write">
      <div className="txt">
        <h2>Have something to say about India&apos;s policies?</h2>
        <p>If you&apos;re 30 or under, write for us. Our editors review every piece, work with you on edits, and publish it under your name. You keep your copyright.</p>
      </div>
      <div className="btns">
        <Link href="/submit" className="btn btn-accent">Submit your piece</Link>
        <Link href="/guidelines" className="btn btn-ghost">Writer guidelines</Link>
      </div>
    </section>
  );
}
