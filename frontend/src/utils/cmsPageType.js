const coreSiteSlugs = new Set([
  'about', 'about-us',
  'projects', 'project', 'our-projects',
  'contact', 'contact-us',
  'blog', 'blogs',
  'home', 'homepage',
  'privacy', 'privacy-policy', 'terms', 'terms-and-conditions',
]);

export function getCmsPageType(page) {
  const slug = (page.slug || '').toLowerCase().trim();
  const path = (page.fullPath || '').toLowerCase().trim();

  if (slug === 'services' || slug === 'service' || path.startsWith('/services') || page.template === 'service-page') {
    return 'service';
  }

  return coreSiteSlugs.has(slug) ? 'site' : 'landing';
}
