import { templates } from '@/app/template-data';
import { absoluteUrl } from './site-url';

/**
 * Build share-preview metadata (Open Graph + Twitter card) for an invitation
 * template page, using the cover image from template-data.js.
 *
 * Usage in a template's server page.js:
 *   export const metadata = templateMetadata('/invitations/bloom', {
 *     title: '…', description: '…', // existing copy, preserved as-is
 *   });
 *
 * Imported cover images (objects with .src/width/height) and remote image
 * URLs are both handled; the emitted image URL is absolute so WhatsApp and
 * other chat apps can render the preview.
 */
export function templateMetadata(href, { title, description, image } = {}) {
  const template = templates.find((item) => item.href === href);
  const cover = image ?? template?.image ?? template?.fallback;
  const coverSrc = typeof cover === 'string' ? cover : cover?.src;
  const isSvg = typeof coverSrc === 'string' && coverSrc.split('?')[0].endsWith('.svg');
  const imageUrl = coverSrc && !isSvg ? absoluteUrl(coverSrc) : undefined;
  const resolvedTitle = title || (template ? `${template.name} | EventNova` : 'Invitation | EventNova');
  const resolvedDescription =
    description ||
    (template ? `${template.name} — ${template.style}. A digital invitation design by EventNova.` : 'A digital invitation design by EventNova.');
  const images = imageUrl
    ? [{ url: imageUrl, ...(cover?.width ? { width: cover.width, height: cover.height } : {}), alt: template ? `${template.name} invitation design` : resolvedTitle }]
    : undefined;

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    alternates: { canonical: absoluteUrl(href) },
    openGraph: {
      type: 'website',
      siteName: 'EventNova',
      title: resolvedTitle,
      description: resolvedDescription,
      url: absoluteUrl(href),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title: resolvedTitle,
      description: resolvedDescription,
      ...(images ? { images: images.map((item) => item.url) } : {}),
    },
  };
}
