import Link from 'next/link';
import { logout } from '@/app/admin/actions';

export default function AdminBar({ session }) {
  const isOwner = session?.role === 'owner';
  return (
    <div className="admin-bar">
      <div className="wrap">
        <div>
          <strong>Editor dashboard</strong>
          {session && (
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>
              {session.email} · {isOwner ? 'Owner' : 'Editor'}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <Link href="/admin">Submissions</Link>
          <Link href="/admin/profile">My profile</Link>
          {isOwner && <Link href="/admin/subscribers">Subscribers</Link>}
          {isOwner && <Link href="/admin/team">Team</Link>}
          <form action={logout}><button className="btn btn-sm btn-ghost" style={{ color: '#fff' }}>Sign out</button></form>
        </div>
      </div>
    </div>
  );
}
