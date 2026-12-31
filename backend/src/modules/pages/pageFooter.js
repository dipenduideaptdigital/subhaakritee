
const coreSiteSlugs = new Set([
  'about', 'about-us', 'projects', 'project', 'our-projects',
  'contact', 'contact-us', 'blog', 'blogs', 'home', 'homepage', 'careers',
  'privacy', 'privacy-policy', 'terms', 'terms-and-conditions', 'disclaimer',
]);

export const isLandingPage = page => {
  if (
    page?.template === 'service-page' ||
    page?.template === 'site-page'
  ) return false;

  if (page?.template === 'landing-page') return true;
  const slug = (page?.slug || '').toLowerCase().trim();
  const path = (page?.fullPath || '').toLowerCase().trim();
  return slug !== 'services' && slug !== 'service' &&
    !path.startsWith('/services') && page?.template !== 'service-page' &&
    !coreSiteSlugs.has(slug);
};

export const hasPageFooter = content => Boolean(
  content?.footer && typeof content.footer === 'object' && !Array.isArray(content.footer)
);

export const withPageFooter = (content, footer) => hasPageFooter(content)
  ? content
  : { ...(content || { blocks: [] }), footer: structuredClone(footer || {}) };

export const initialPageFooter = normal => ({ ...(normal || {}), phone2: '', email2: '' });
