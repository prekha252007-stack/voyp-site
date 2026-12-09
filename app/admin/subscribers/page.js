import { requireOwner } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/util';
import AdminBar from '@/components/AdminBar';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Subscribers', robots: { index: false } };

export default async function Subscribers() {
  const session = await requireOwner();
  const d = db();
  const { data } = d ? await d.from('subscribers').select('*').order('created_at', { ascending: false }) : { data: [] };
  const list = data || [];
  return (
    <>
      <AdminBar session={session} />
      <main className="page wrap">
        <div className="pagehead">
          <h1>Newsletter subscribers</h1>
          <p>{list.length} {list.length === 1 ? 'person' : 'people'}. <a href="/admin/subscribers/csv" style={{ textDecoration: 'underline' }}>Download as CSV</a> to import into MailerLite or Mailchimp.</p>
        </div>
        <div className="tablewrap">
          <table className="list" style={{ minWidth: 0 }}>
            <thead><tr><th>Email</th><th>Joined</th></tr></thead>
            <tbody>{list.map((s) => <tr key={s.email}><td>{s.email}</td><td>{formatDate(s.created_at)}</td></tr>)}</tbody>
          </table>
        </div>
      </main>
    </>
  );
}
