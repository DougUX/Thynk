import { SITE_URL } from '../lib/seo';

// Built into /robots.txt at export time.
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
