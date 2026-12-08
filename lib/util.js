export function slugify(text) {
  return (
    String(text)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 70) || 'piece'
  );
}

/** Text without formatting, for both older Markdown pieces and new rich-text pieces. */
export function toPlain(text) {
  const t = String(text || '');
  if (!t.startsWith('<!--rich-->')) return t;
  return t
    .replace(/<\/(p|h\d|li|blockquote)>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function wordCount(text) {
  return toPlain(text).trim().split(/\s+/u).filter(Boolean).length;
}

export function readMinutes(text) {
  return Math.max(1, Math.round(wordCount(text) / 220));
}

export function initials(name) {
  return String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

const IST = 'Asia/Kolkata';

export function formatDate(d) {
  if (!d) return '';
  return new Intl.DateTimeFormat('en-IN', { timeZone: IST, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
}

export function formatDateTime(d) {
  if (!d) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
  }).format(new Date(d));
}

export function todayLong() {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date());
}

export function timeAgo(d) {
  if (!d) return '';
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} hrs ago`;
  if (s < 172800) return 'Yesterday';
  return formatDate(d);
}

/** First ~30 words, for when a piece has no standfirst. */
export function excerpt(text, words = 30) {
  const clean = toPlain(text).replace(/[#*_>`\[\]()]/g, '').replace(/\s+/g, ' ').trim();
  const parts = clean.split(' ');
  return parts.length > words ? parts.slice(0, words).join(' ') + '…' : clean;
}
