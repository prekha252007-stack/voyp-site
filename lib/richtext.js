import 'server-only';
import sanitizeHtml from 'sanitize-html';
import { marked } from 'marked';
import { EDITOR_FONTS, EDITOR_SIZES, EDITOR_COLORS } from './editor-options';

/**
 * Article text is stored in one of two formats:
 *  - Older pieces: Markdown / plain text (no marker). These still render exactly as before.
 *  - New pieces from the rich editor: cleaned HTML that starts with RICH_MARKER.
 * Nothing is converted in the database until an editor saves the piece again.
 */
export const RICH_MARKER = '<!--rich-->';

export function isRich(content) {
  return typeof content === 'string' && content.startsWith(RICH_MARKER);
}

const fontValues = EDITOR_FONTS.map((f) => f.value).filter(Boolean);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fontRe = new RegExp(`^(${fontValues.map(escapeRe).join('|')})$`);
const sizeRe = new RegExp(`^(${EDITOR_SIZES.map((s) => s.value).filter(Boolean).map(escapeRe).join('|')})$`);
// Browsers may rewrite #b8430f as rgb(184, 67, 15), so accept both spellings of each palette colour.
const toRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb\\(\\s*${(n >> 16) & 255},\\s*${(n >> 8) & 255},\\s*${n & 255}\\s*\\)`;
};
const colorHexes = EDITOR_COLORS.map((c) => c.value).filter(Boolean);
const colorRe = new RegExp(`^(${[...colorHexes.map(escapeRe), ...colorHexes.map(toRgb)].join('|')})$`, 'i');

const SANITIZE = {
  allowedTags: [
    'p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'sup', 'sub',
    'blockquote', 'ul', 'ol', 'li', 'a', 'span', 'hr',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    span: ['style'],
    p: ['style'],
    h2: ['style'],
    h3: ['style'],
    h4: ['style'],
    li: ['style'],
    ol: ['start'],
  },
  allowedStyles: {
    '*': {
      color: [colorRe],
      'font-family': [fontRe],
      'font-size': [sizeRe],
      'text-align': [/^(left|center|right|justify)$/],
    },
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  transformTags: {
    a: (tagName, attribs) => ({
      tagName: 'a',
      attribs: { href: attribs.href, target: '_blank', rel: 'noopener noreferrer nofollow' },
    }),
  },
  // Drop empty <span> wrappers left behind when styles are removed.
  exclusiveFilter: (frame) => frame.tag === 'span' && !frame.attribs.style && !frame.text.trim(),
};

/** Clean HTML from the editor so only safe formatting survives (no scripts, no tracking, no odd styles). */
export function cleanHtml(html) {
  return sanitizeHtml(String(html || ''), SANITIZE).trim();
}

/** Prepare editor HTML for saving: clean it and add the marker. */
export function toStoredContent(html) {
  const clean = cleanHtml(html);
  return clean ? RICH_MARKER + clean : '';
}

/** HTML ready to put on a page (for rich pieces). */
export function renderHtml(content) {
  return cleanHtml(String(content || '').slice(RICH_MARKER.length));
}

/** HTML to load into the editor: rich pieces as-is, older Markdown pieces converted for editing. */
export function toEditorHtml(content) {
  if (!content) return '';
  if (isRich(content)) return renderHtml(content);
  return cleanHtml(marked.parse(String(content), { breaks: false, gfm: true }));
}

/** Plain text (for word counts, excerpts, emails). Works for both formats. */
export function plainText(content) {
  const raw = isRich(content) ? sanitizeHtml(content.replace(/<\/(p|h\d|li|blockquote)>/g, ' '), { allowedTags: [], allowedAttributes: {} }) : String(content || '');
  return raw.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
