import { projects } from '../data/projects';
import { SITE_URL } from '../lib/seo';

// Built into /sitemap.xml at export time.
export default function sitemap() {
  const pages = ['/', '/work/', '/studio/', '/lab/', '/lab/my-process/', '/contact/'];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly', priority: p === '/' ? 1 : 0.8 })),
    ...projects.map((p) => ({ url: `${SITE_URL}/work/${p.slug}/`, changeFrequency: 'yearly', priority: 0.6 })),
  ];
}
