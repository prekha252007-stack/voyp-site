import Link from 'next/link';
import Avatar from '@/components/Avatar';
import { getWriters } from '@/lib/db';
import { initials } from '@/lib/util';

export const revalidate = 60;
export const metadata = { title: 'Our writers' };

export default async function WritersPage() {
  const writers = await getWriters();
  return (
    <main className="page wrap">
      <div className="pagehead">
        <h1>Our writers</h1>
        <p>Every writer on Voices of Young Policy Makers India is 30 or under.</p>
      </div>
      {writers.length ? (
        <div className="ogrid">
          {writers.map((w) => (
            <Link key={w.id} href={`/writers/${w.slug}`} className="ocard" style={{ border: '1px solid var(--rule)' }}>
              <div className="who">
                <Avatar name={w.name} src={w.photo_url} />
                <div>
                  <div className="n">{w.name}</div>
                  <div className="c">{w.city || 'Contributor'} · {w.count} {w.count === 1 ? 'piece' : 'pieces'}</div>
                </div>
              </div>
              {w.bio && <span className="meta" style={{ lineHeight: 1.5 }}>{w.bio}</span>}
            </Link>
          ))}
        </div>
      ) : (
        <div className="box">
          <h3>Our first writers are on their way</h3>
          <p>Writer profiles appear here once their first piece is published.</p>
          <Link href="/submit" className="btn btn-accent" style={{ alignSelf: 'flex-start' }}>Write for us</Link>
        </div>
      )}
    </main>
  );
}
