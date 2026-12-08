import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { getArticle } from '@/lib/db';
import { sectionName, siteUrl, SITE_NAME } from '@/lib/config';
import { formatDate, readMinutes, initials, excerpt } from '@/lib/util';
import CopyLink from '@/components/CopyLink';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getArticle(slug);
  if (!p) return { title: 'Not found' };
  const description = p.dek || excerpt(p.content, 30);
  return {
    title: p.title,
    description,
    openGraph: { title: p.title, description, type: 'article', images: p.images?.[0] ? [p.images[0]] : ['/logo.png'] },
    twitter: { card: 'summary_large_image', title: p.title, description },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const p = await getArticle(slug);
  if (!p) notFound();

  const url = siteUrl(`/article/${p.slug}`);
  const shareText = encodeURIComponent(`${p.title} — ${SITE_NAME}`);

  return (
    <main className="page wrap">
      <article className="narrow">
        <header className="article-head">
          <Link href={`/section/${p.section}`} className="kicker">{sectionName(p.section)}</Link>
          <h1>{p.title}</h1>
          {p.dek && <p className="dek">{p.dek}</p>}
          <div className="meta">
            By <Link href={`/writers/${p.writer?.slug}`} style={{ fontWeight: 600 }}>{p.writer?.name}</Link>
            {' · '}{formatDate(p.published_at)}{' · '}{readMinutes(p.content)} min read
          </div>
        </header>

        {p.images?.[0] && (
          <figure style={{ margin: '24px 0' }}>
            <img src={p.images[0]} alt="" className="cover" style={{ maxHeight: 480 }} />
            {p.image_credit && <figcaption className="meta" style={{ marginTop: 6 }}>{p.image_credit}</figcaption>}
          </figure>
        )}

        <div className="prose">
          <ReactMarkdown skipHtml>{p.content}</ReactMarkdown>
        </div>

        {p.images?.[1] && (
          <figure style={{ margin: '24px 0' }}>
            <img src={p.images[1]} alt="" className="cover" />
            {p.image_credit && <figcaption className="meta" style={{ marginTop: 6 }}>{p.image_credit}</figcaption>}
          </figure>
        )}

        <div className="share">
          <a className="btn btn-light btn-sm" href={`https://wa.me/?text=${shareText}%20${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          <a className="btn btn-light btn-sm" href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">Share on X</a>
          <a className="btn btn-light btn-sm" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <CopyLink url={url} />
        </div>

        <div className="bio">
          <div className="avatar lg">{initials(p.writer?.name)}</div>
          <div>
            <Link href={`/writers/${p.writer?.slug}`} style={{ fontWeight: 600, fontSize: 17 }}>{p.writer?.name}</Link>
            {p.writer?.city && <span className="meta"> · {p.writer.city}</span>}
            {p.writer?.bio && <p>{p.writer.bio}</p>}
          </div>
        </div>
        <p className="disclaimer">Views expressed are the writer&apos;s own and do not necessarily reflect those of {SITE_NAME}.</p>
      </article>
    </main>
  );
}
