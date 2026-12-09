import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleBody from '@/components/ArticleBody';
import RichEditor from '@/components/RichEditor';
import { toEditorHtml } from '@/lib/richtext';
import { requireAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { SECTIONS, STATUS_LABELS, sectionName } from '@/lib/config';
import { formatDate, wordCount } from '@/lib/util';
import AdminBar from '@/components/AdminBar';
import Messages from '@/components/Messages';
import { sendMessage, saveEdits, publish, unpublish, makeLead, removePiece } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Submission', robots: { index: false } };

export default async function AdminPiece({ params, searchParams }) {
  const session = await requireAdmin();
  const isOwner = session.role === 'owner';
  const { id } = await params;
  const sp = await searchParams;
  const d = db();
  if (!d) notFound();
  const { data: p } = await d.from('pieces').select('*, writer:writers(*)').eq('id', id).maybeSingle();
  if (!p) notFound();
  const { data: messages } = await d.from('messages').select('*').eq('piece_id', id).order('created_at');

  const banner =
    (sp.sent && 'Message sent to the writer.') ||
    (sp.saved && 'Changes saved.') ||
    (sp.published && 'Published! The writer has been emailed the link.') ||
    (sp.lead && 'This is now the lead story on the homepage.');

  return (
    <>
      <AdminBar session={session} />
      <main className="page wrap">
        <p><Link href="/admin" className="meta">← All submissions</Link></p>
        {banner && <div className="notice">{banner}</div>}
        {sp.confirm && <div className="error">To delete, type DELETE in the box and press Delete again.</div>}

        <div className="pagehead">
          <span className={`pill ${p.status}`}>{STATUS_LABELS[p.status]}</span>{' '}
          {p.is_lead && <span className="pill">Lead story</span>}
          <h1 style={{ marginTop: 10 }}>{p.title}</h1>
          <p>
            {p.writer.name} · {p.writer.email} · age {p.writer.age}
            {p.writer.city ? ` · ${p.writer.city}` : ''} · {sectionName(p.section)} · {wordCount(p.content)} words · received {formatDate(p.created_at)}
          </p>
        </div>

        <div className="panel">
          <h2>Actions</h2>
          <div className="actions">
            {p.status !== 'published' ? (
              <form action={publish}><input type="hidden" name="id" value={p.id} /><button className="btn btn-accent">Publish now</button></form>
            ) : (
              <>
                <Link href={`/article/${p.slug}`} className="btn btn-light" target="_blank">View live</Link>
                {!p.is_lead && <form action={makeLead}><input type="hidden" name="id" value={p.id} /><button className="btn btn-ink">Make lead story</button></form>}
                <form action={unpublish}><input type="hidden" name="id" value={p.id} /><button className="btn btn-light">Unpublish</button></form>
              </>
            )}
          </div>
        </div>

        <div className="panel">
          <h2>Conversation with the writer</h2>
          <Messages messages={messages} viewer="editor" writerName={p.writer.name} />
          <form action={sendMessage}>
            <input type="hidden" name="id" value={p.id} />
            <div className="field">
              <label htmlFor="body">Message to the writer (sent by email)</label>
              <textarea id="body" name="body" rows={6} />
            </div>
            <div className="field" style={{ maxWidth: 360 }}>
              <label htmlFor="status">Update status</label>
              <select id="status" name="status" defaultValue="">
                <option value="">— no change —</option>
                <option value="pending">Under review</option>
                <option value="changes">Changes requested</option>
                <option value="accepted">Accepted – scheduled for publishing</option>
                <option value="declined">Not accepted</option>
              </select>
            </div>
            <button className="btn btn-ink">Send to writer</button>
          </form>
        </div>

        {p.images?.length > 0 && (
          <div className="panel">
            <h2>Images</h2>
            <div className="thumbs">
              {p.images.map((src, i) => (
                <figure key={src}><a href={src} target="_blank" rel="noreferrer"><img src={src} alt="" /></a><figcaption>{i === 0 ? 'Cover image' : 'Image 2'}</figcaption></figure>
              ))}
            </div>
            <p className="meta">Credit: {p.image_credit || '—'}</p>
          </div>
        )}

        <div className="panel">
          <h2>Edit the piece</h2>
          <form action={saveEdits}>
            <input type="hidden" name="id" value={p.id} />
            <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" type="text" defaultValue={p.title} /></div>
            <div className="field"><label htmlFor="dek">One-line summary</label><input id="dek" name="dek" type="text" defaultValue={p.dek || ''} /></div>
            <div className="field" style={{ maxWidth: 360 }}>
              <label htmlFor="section">Section</label>
              <select id="section" name="section" defaultValue={p.section}>
                {SECTIONS.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label id="content-label">Text</label>
              <RichEditor name="content" initialHtml={toEditorHtml(p.content)} minHeight={420} />
              <small>Use the toolbar for headings, fonts, sizes, colours, quotes, lists, links and citations. Press Save changes when done.</small>
            </div>
            <div className="field"><label htmlFor="image_credit">Image credit</label><input id="image_credit" name="image_credit" type="text" defaultValue={p.image_credit || ''} /></div>
            <h3 style={{ margin: '24px 0 12px', fontSize: 16 }}>Writer&apos;s public profile</h3>
            <div className="row2">
              <div className="field"><label htmlFor="writer_name">Name</label><input id="writer_name" name="writer_name" type="text" defaultValue={p.writer.name} /></div>
              <div className="field"><label htmlFor="writer_city">City</label><input id="writer_city" name="writer_city" type="text" defaultValue={p.writer.city || ''} /></div>
            </div>
            <div className="field"><label htmlFor="writer_bio">Bio</label><textarea id="writer_bio" name="writer_bio" rows={2} defaultValue={p.writer.bio || ''} /></div>
            <button className="btn btn-ink">Save changes</button>
          </form>
        </div>

        <div className="panel">
          <h2>Preview</h2>
          {p.dek && <p style={{ fontSize: 18, color: 'var(--text)' }}>{p.dek}</p>}
          <ArticleBody content={p.content} />
        </div>

        {isOwner && (
          <div className="panel" style={{ borderColor: '#f3c2bd' }}>
            <h2>Delete submission</h2>
            <form action={removePiece} className="inline-form">
              <input type="hidden" name="id" value={p.id} />
              <label htmlFor="confirm" className="sr">Type DELETE to confirm</label>
              <input id="confirm" name="confirm" type="text" placeholder="Type DELETE" style={{ maxWidth: 200 }} />
              <button className="btn btn-light" style={{ color: '#8e1c1c' }}>Delete permanently</button>
            </form>
          </div>
        )}
      </main>
    </>
  );
}
