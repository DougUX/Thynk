// Shared page metadata: title, description, canonical URL and the link preview
// (Open Graph + Twitter card) that WhatsApp, LinkedIn, iMessage and X show.
export const SITE_URL = 'https://www.thynk.uk';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';

export function pageMeta({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}) {
  // LinkedIn ignores WebP previews, so those pages fall back to the default card.
  const img = image && !/\.webp$/i.test(image) ? image : DEFAULT_OG_IMAGE;
  const images = [{ url: img, ...(img === DEFAULT_OG_IMAGE ? { width: 1200, height: 630 } : {}), alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: 'THYNK',
      locale: 'en_GB',
      url: path,
      title,
      description,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  };
}
