const coreSiteSlugs = new Set([
  'about', 'about-us',
  'projects', 'project', 'our-projects',
  'contact', 'contact-us',
  'blog', 'blogs',
  'home', 'homepage',
  'privacy', 'privacy-policy', 'terms', 'terms-and-conditions',
]);

export function getCmsPageType(page) {
  if (page.template === 'service-page') return 'service';
  if (page.template === 'site-page') return 'site';
  if (page.template === 'landing-page') return 'landing';
  const slug = (page.slug || '').toLowerCase().trim();
  const path = (page.fullPath || '').toLowerCase().trim();

  if (slug === 'services' || slug === 'service' || path.startsWith('/services') || page.template === 'service-page') {
    return 'service';
  }

  return coreSiteSlugs.has(slug) ? 'site' : 'landing';
}
