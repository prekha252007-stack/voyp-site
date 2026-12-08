import Link from 'next/link';
import { logout } from '@/app/admin/actions';

export default function AdminBar() {
  return (
    <div className="admin-bar">
      <div className="wrap">
        <strong>Editor dashboard</strong>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <Link href="/admin">Submissions</Link>
          <Link href="/admin/subscribers">Subscribers</Link>
          <form action={logout}><button className="btn btn-sm btn-ghost" style={{ color: '#fff' }}>Sign out</button></form>
        </div>
      </div>
    </div>
  );
}
