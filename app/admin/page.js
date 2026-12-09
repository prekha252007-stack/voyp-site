import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { STATUS_LABELS, sectionName } from '@/lib/config';
import { formatDate } from '@/lib/util';
import AdminBar from '@/components/AdminBar';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Submissions', robots: { index: false } };

const TABS = [
  ['open', 'Needs action'],
  ['pending', 'Under review'],
  ['changes', 'Changes requested'],
  ['accepted', 'Accepted'],
  ['published', 'Published'],
  ['declined', 'Not accepted'],
  ['all', 'All'],
];

export default async function AdminHome({ searchParams }) {
  const session = await requireAdmin();
  const { tab = 'open', deleted, denied } = await searchParams;
  const d = db();

  let rows = [];
  if (d) {
    let q = d
      .from('pieces')
      .select('id,title,section,status,created_at,is_lead,writer:writers(name,email,age),messages(sender,created_at)')
      .order('created_at', { ascending: false })
      .limit(200);
    if (tab === 'open') q = q.in('status', ['pending', 'changes', 'accepted']);
    else if (tab !== 'all') q = q.eq('status', tab);
    const { data } = await q;
    rows = (data || []).map((r) => {
      const last = [...(r.messages || [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
      return { ...r, needsReply: last?.sender === 'writer' };
    });
  }

  return (
    <>
      <AdminBar session={session} />
      <main className="page wrap">
        <div className="pagehead"><h1>Submissions</h1></div>
        {!d && <div className="error">The database isn&apos;t connected yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.</div>}
        {deleted && <div className="notice">Submission deleted.</div>}
        {denied && <div className="error">That page is only available to the owner account.</div>}
        <div className="tabs">
          {TABS.map(([k, label]) => (
            <Link key={k} href={`/admin?tab=${k}`} className={tab === k ? 'on' : ''}>{label}</Link>
          ))}
        </div>
        {rows.length === 0 ? (
          <p className="meta">Nothing here.</p>
        ) : (
          <div className="tablewrap">
            <table className="list">
              <thead><tr><th>Title</th><th>Writer</th><th>Section</th><th>Status</th><th>Received</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Link href={`/admin/${r.id}`} style={{ fontWeight: 600 }}>{r.title}</Link>
                      {r.needsReply && <div><span className="pill pending">Writer replied</span></div>}
                      {r.is_lead && <div><span className="pill">Lead story</span></div>}
                    </td>
                    <td>{r.writer?.name}<div className="meta" style={{ fontSize: 12 }}>{r.writer?.email} · {r.writer?.age}</div></td>
                    <td>{sectionName(r.section)}</td>
                    <td><span className={`pill ${r.status}`}>{STATUS_LABELS[r.status]}</span></td>
                    <td>{formatDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
