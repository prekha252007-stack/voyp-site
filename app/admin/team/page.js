import { requireOwner, ownerEmail } from '@/lib/auth';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/util';
import AdminBar from '@/components/AdminBar';
import { addEditor, removeEditor } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Team', robots: { index: false, follow: false } };

const ERRORS = {
  email: 'Please enter a valid email address.',
  owner: 'That is the owner account, which already has full access.',
  db: 'Could not save. Has the editors table been created in Supabase? (See SETUP.md, step "Team".)',
};

export default async function TeamPage({ searchParams }) {
  const session = await requireOwner();
  const sp = await searchParams;
  const { data, error } = await db().from('editors').select('*').order('created_at');
  const editors = data || [];

  return (
    <>
      <AdminBar session={session} />
      <main className="page wrap" style={{ maxWidth: 760 }}>
        <div className="pagehead">
          <h1>Team</h1>
          <p>Editors can review, edit, message writers and publish. Only you (the owner) can see subscribers, manage the team and delete submissions.</p>
        </div>

        {sp.added && <div className="notice">Editor added. They&apos;ve been emailed instructions to sign in.</div>}
        {sp.removed && <div className="notice">Editor removed. They can no longer open the dashboard.</div>}
        {sp.error && <div className="error">{ERRORS[sp.error] || 'Something went wrong.'}</div>}
        {error && (
          <div className="error">
            The editors table isn&apos;t set up yet. In Supabase, open SQL Editor and run the &quot;Team&quot; snippet from SETUP.md.
          </div>
        )}

        <div className="panel">
          <h2>Owner</h2>
          <p style={{ margin: 0 }}>{ownerEmail()} <span className="pill">Full access</span></p>
        </div>

        <div className="panel">
          <h2>Editors</h2>
          {editors.length === 0 ? (
            <p className="meta">No editors yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {editors.map((e) => (
                <div key={e.email} style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--rule)' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{e.name || e.email}</div>
                    <div className="meta" style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{e.name ? `${e.email} · ` : ''}added {formatDate(e.created_at)}</div>
                  </div>
                  <form action={removeEditor}>
                    <input type="hidden" name="email" value={e.email} />
                    <button className="btn btn-light btn-sm" style={{ color: '#8e1c1c', whiteSpace: 'nowrap' }}>Remove</button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <h2>Add an editor</h2>
          <form action={addEditor}>
            <div className="row2">
              <div className="field"><label htmlFor="ed-name">Name</label><input id="ed-name" name="name" type="text" maxLength={80} /></div>
              <div className="field"><label htmlFor="ed-email">Email *</label><input id="ed-email" name="email" type="email" required maxLength={120} /></div>
            </div>
            <button className="btn btn-ink">Add editor</button>
          </form>
        </div>
      </main>
    </>
  );
}
