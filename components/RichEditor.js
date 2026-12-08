'use client';
import { useState } from 'react';
import { useEditor, useEditorState, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle, Color, FontFamily, FontSize } from '@tiptap/extension-text-style';
import TextAlign from '@tiptap/extension-text-align';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';
import { EDITOR_FONTS, EDITOR_SIZES, EDITOR_COLORS } from '@/lib/editor-options';

const URL_RE = /^(https?:\/\/[^\s]+)$/i;

/** Turn "Title https://link" into text with the link part clickable. */
function textWithLinks(src) {
  return src
    .split(/(\s+)/)
    .filter((t) => t.length)
    .map((t) => (URL_RE.test(t) ? { type: 'text', text: t, marks: [{ type: 'link', attrs: { href: t } }] } : { type: 'text', text: t }));
}

/** Adds a numbered marker [n] at the cursor and the source to a "References" list at the end. */
function addCitation(editor) {
  const src = window.prompt('Source for this citation (e.g. title, author, year and/or a link):');
  if (!src || !src.trim()) return;
  const { to } = editor.state.selection;
  const doc = editor.state.doc;

  let headingSeen = false;
  let listPos = -1;
  let listNode = null;
  doc.forEach((node, offset) => {
    if (node.type.name === 'heading' && node.textContent.trim().toLowerCase() === 'references') {
      headingSeen = true;
      listPos = -1;
      listNode = null;
    } else if (headingSeen && !listNode && node.type.name === 'orderedList') {
      listPos = offset;
      listNode = node;
    }
  });
  const n = (listNode ? listNode.childCount : 0) + 1;
  const item = { type: 'listItem', content: [{ type: 'paragraph', content: textWithLinks(src.trim()) }] };

  // 1) Add the source to the references list (after the cursor, so the cursor position stays valid).
  if (listNode && listPos > to) {
    editor.chain().insertContentAt(listPos + listNode.nodeSize - 1, item).run();
  } else {
    editor
      .chain()
      .insertContentAt(editor.state.doc.content.size, [
        { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'References' }] },
        { type: 'orderedList', content: [item] },
      ])
      .run();
  }
  // 2) Add the [n] marker where the cursor was.
  const marker = `[${n}]`;
  editor
    .chain()
    .focus()
    .insertContentAt(to, { type: 'text', text: marker, marks: [{ type: 'superscript' }] })
    .setTextSelection(to + marker.length)
    .unsetSuperscript()
    .run();
}

function setLink(editor) {
  const prev = editor.getAttributes('link').href || '';
  const url = window.prompt('Link address (https://…). Leave empty to remove the link:', prev);
  if (url === null) return;
  const href = url.trim();
  if (!href) {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    return;
  }
  const safe = /^(https?:\/\/|mailto:)/i.test(href) ? href : `https://${href}`;
  if (editor.state.selection.empty && !editor.isActive('link')) {
    editor.chain().focus().insertContent({ type: 'text', text: safe, marks: [{ type: 'link', attrs: { href: safe } }] }).run();
  } else {
    editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run();
  }
}

function Btn({ on, label, title, onClick, disabled }) {
  return (
    <button
      type="button"
      className={`rt-btn${on ? ' on' : ''}`}
      aria-label={title}
      aria-pressed={on === undefined ? undefined : !!on}
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}

export default function RichEditor({ name = 'content', initialHtml = '', placeholder = 'Start writing…', onChange, minHeight = 360 }) {
  // What gets submitted with the form. Starts as the existing text, so nothing is lost if the editor fails to load.
  const [html, setHtml] = useState(initialHtml || '');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      Superscript,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder }),
    ],
    content: initialHtml || '',
    editorProps: { attributes: { class: 'prose rt-content', style: `min-height:${minHeight}px` } },
    onUpdate: ({ editor: ed }) => {
      const next = ed.isEmpty ? '' : ed.getHTML();
      setHtml(next);
      onChange?.({ html: next, text: ed.getText() });
    },
  });

  const s = useEditorState({
    editor,
    selector: ({ editor: ed }) =>
      ed
        ? {
            bold: ed.isActive('bold'),
            italic: ed.isActive('italic'),
            underline: ed.isActive('underline'),
            strike: ed.isActive('strike'),
            sup: ed.isActive('superscript'),
            quote: ed.isActive('blockquote'),
            ul: ed.isActive('bulletList'),
            ol: ed.isActive('orderedList'),
            link: ed.isActive('link'),
            block: ed.isActive('heading', { level: 2 }) ? 'h2' : ed.isActive('heading', { level: 3 }) ? 'h3' : 'p',
            align: ed.isActive({ textAlign: 'center' }) ? 'center' : ed.isActive({ textAlign: 'right' }) ? 'right' : 'left',
            font: ed.getAttributes('textStyle').fontFamily || '',
            size: ed.getAttributes('textStyle').fontSize || '',
            color: ed.getAttributes('textStyle').color || '',
            canUndo: ed.can().undo(),
            canRedo: ed.can().redo(),
          }
        : null,
  });

  const c = () => editor.chain().focus();

  return (
    <div className="rt">
      <input type="hidden" name={name} value={html} readOnly />
      {editor && s && (
        <div className="rt-toolbar" role="toolbar" aria-label="Formatting">
          <div className="rt-group">
            <Btn title="Undo" label="↶" onClick={() => c().undo().run()} disabled={!s.canUndo} />
            <Btn title="Redo" label="↷" onClick={() => c().redo().run()} disabled={!s.canRedo} />
          </div>
          <div className="rt-group">
            <label className="sr" htmlFor={`${name}-block`}>Text style</label>
            <select
              id={`${name}-block`}
              value={s.block}
              onChange={(e) => {
                const v = e.target.value;
                if (v === 'p') c().setParagraph().run();
                else c().setHeading({ level: v === 'h2' ? 2 : 3 }).run();
              }}
            >
              <option value="p">Paragraph</option>
              <option value="h2">Heading</option>
              <option value="h3">Subheading</option>
            </select>
            <label className="sr" htmlFor={`${name}-font`}>Font</label>
            <select
              id={`${name}-font`}
              value={EDITOR_FONTS.some((f) => f.value === s.font) ? s.font : ''}
              onChange={(e) => (e.target.value ? c().setFontFamily(e.target.value).run() : c().unsetFontFamily().run())}
            >
              {EDITOR_FONTS.map((f) => <option key={f.label} value={f.value}>{f.value ? f.label : 'Font'}</option>)}
            </select>
            <label className="sr" htmlFor={`${name}-size`}>Font size</label>
            <select
              id={`${name}-size`}
              value={EDITOR_SIZES.some((z) => z.value === s.size) ? s.size : ''}
              onChange={(e) => (e.target.value ? c().setFontSize(e.target.value).run() : c().unsetFontSize().run())}
            >
              {EDITOR_SIZES.map((z) => <option key={z.label} value={z.value}>{z.label}</option>)}
            </select>
          </div>
          <div className="rt-group">
            <Btn title="Bold" label={<b>B</b>} on={s.bold} onClick={() => c().toggleBold().run()} />
            <Btn title="Italic" label={<i>I</i>} on={s.italic} onClick={() => c().toggleItalic().run()} />
            <Btn title="Underline" label={<u>U</u>} on={s.underline} onClick={() => c().toggleUnderline().run()} />
            <Btn title="Strikethrough" label={<s>S</s>} on={s.strike} onClick={() => c().toggleStrike().run()} />
            <Btn title="Superscript" label={<span>x<sup>2</sup></span>} on={s.sup} onClick={() => c().toggleSuperscript().run()} />
          </div>
          <div className="rt-group rt-colors" aria-label="Text colour">
            {EDITOR_COLORS.map((col) => (
              <button
                key={col.label}
                type="button"
                className={`rt-swatch${(col.value || '') === (s.color || '').toLowerCase() || (!col.value && !s.color) ? ' on' : ''}`}
                style={col.value ? { background: col.value } : undefined}
                title={col.label}
                aria-label={`Text colour: ${col.label}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (col.value ? c().setColor(col.value).run() : c().unsetColor().run())}
              >
                {col.value ? '' : 'A'}
              </button>
            ))}
          </div>
          <div className="rt-group">
            <Btn title="Align left" label="⇤" on={s.align === 'left'} onClick={() => c().setTextAlign('left').run()} />
            <Btn title="Align centre" label="↔" on={s.align === 'center'} onClick={() => c().setTextAlign('center').run()} />
            <Btn title="Align right" label="⇥" on={s.align === 'right'} onClick={() => c().setTextAlign('right').run()} />
          </div>
          <div className="rt-group">
            <Btn title="Bulleted list" label="• List" on={s.ul} onClick={() => c().toggleBulletList().run()} />
            <Btn title="Numbered list" label="1. List" on={s.ol} onClick={() => c().toggleOrderedList().run()} />
            <Btn title="Quote" label="“ Quote" on={s.quote} onClick={() => c().toggleBlockquote().run()} />
            <Btn title="Divider line" label="―" onClick={() => c().setHorizontalRule().run()} />
          </div>
          <div className="rt-group">
            <Btn title="Add or edit link" label="Link" on={s.link} onClick={() => setLink(editor)} />
            <Btn title="Add citation: inserts [n] here and adds the source to References" label="[1] Cite" onClick={() => addCitation(editor)} />
            <Btn title="Clear formatting" label="Clear" onClick={() => c().unsetAllMarks().clearNodes().run()} />
          </div>
        </div>
      )}
      <EditorContent editor={editor} className="rt-box" />
      {!editor && <div className="rt-box rt-loading" style={{ minHeight }}>Loading editor…</div>}
    </div>
  );
}
