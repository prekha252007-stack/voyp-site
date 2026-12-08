import { siteUrl } from '@/lib/config';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/status', '/api'] }],
    sitemap: siteUrl('/sitemap.xml'),
  };
}
