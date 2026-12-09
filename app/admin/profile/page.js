import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import AdminBar from '@/components/AdminBar';
import ProfileForm from '@/components/ProfileForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My profile', robots: { index: false, follow: false } };

export default async function MyProfile() {
  const session = await requireAdmin();
  const { data, error } = await db().from('editors').select('*').eq('email', session.email).maybeSingle();
  const setupMissing = !!error || (data && !('photo_url' in data));

  return (
    <>
      <AdminBar session={session} />
      <main className="page wrap" style={{ maxWidth: 620 }}>
        <div className="pagehead">
          <h1>My profile</h1>
          <p>This is what readers see about you in &quot;Editorial team&quot; on the About page.</p>
        </div>
        {setupMissing && (
          <div className="error">Profiles aren&apos;t switched on yet. The owner needs to run the &quot;Profiles&quot; SQL step in Supabase first.</div>
        )}
        <div className="panel">
          <ProfileForm
            endpoint="/api/admin/profile"
            initial={{ ...(data || {}), name: data?.name || '' }}
            fields={['name', 'title', 'bio', 'show_public']}
          />
        </div>
      </main>
    </>
  );
}
