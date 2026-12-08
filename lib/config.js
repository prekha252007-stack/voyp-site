export const SITE_NAME = 'Voices of Young Policy Makers India';
export const SITE_TAGLINE = "India's platform for young voices on policy · Every writer is 30 or under";
export const MAX_AGE = 30;
export const MIN_WORDS = 300;
export const MAX_WORDS = 2000;
export const MAX_IMAGES = 2;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // after in-browser resizing

export const SECTIONS = [
  { slug: 'politics', name: 'Politics' },
  { slug: 'policy', name: 'Policy' },
  { slug: 'economy', name: 'Economy' },
  { slug: 'law-justice', name: 'Law & Justice' },
  { slug: 'education', name: 'Education' },
  { slug: 'health', name: 'Health' },
  { slug: 'environment', name: 'Environment' },
  { slug: 'tech', name: 'Tech' },
  { slug: 'opinion', name: 'Opinion' },
];

export const STATUS_LABELS = {
  pending: 'Under review',
  changes: 'Changes requested',
  accepted: 'Accepted – scheduled for publishing',
  declined: 'Not accepted',
  published: 'Published',
};

export function sectionName(slug) {
  return SECTIONS.find((s) => s.slug === slug)?.name || slug;
}

export function siteUrl(path = '') {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  return base + path;
}

export const EDITOR_EMAIL = () => process.env.EDITOR_EMAIL || process.env.SMTP_USER || '';
