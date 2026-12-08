import { getPublished } from '@/lib/db';
import { siteUrl, SECTIONS } from '@/lib/config';

export const revalidate = 3600;

export default async function sitemap() {
  const pieces = await getPublished(500);
  return [
    { url: siteUrl('/'), changeFrequency: 'daily' },
    ...SECTIONS.map((s) => ({ url: siteUrl(`/section/${s.slug}`) })),
    ...pieces.map((p) => ({ url: siteUrl(`/article/${p.slug}`), lastModified: p.published_at })),
  ];
}
