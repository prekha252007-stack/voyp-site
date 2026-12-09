import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (session?.role !== 'owner') return new Response('Not allowed', { status: 403 });
  const d = db();
  const { data } = d ? await d.from('subscribers').select('*').order('created_at') : { data: [] };
  const csv = 'email,joined\n' + (data || []).map((s) => `${s.email},${s.created_at}`).join('\n');
  return new Response(csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="subscribers.csv"' },
  });
}
