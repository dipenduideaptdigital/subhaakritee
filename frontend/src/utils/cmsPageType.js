const coreSiteSlugs = new Set([
  'about', 'about-us',
  'projects', 'project', 'our-projects',
  'contact', 'contact-us',
  'blog', 'blogs',
  'home', 'homepage', 'careers',
  'privacy', 'privacy-policy', 'terms', 'terms-and-conditions', 'disclaimer',
]);

export function getPageDisplayPath(page) {
  const path = page.fullPath || `/${page.slug || ''}`;
  return page.deletedAt ? path.replace(/__deleted__\d+$/, '') : path;
}

export function getCmsPageType(page) {
  if (page.template === 'service-page') return 'service';
  if (page.template === 'site-page') return 'site';
  if (page.template === 'landing-page') return 'landing';
  const rawSlug = (page.slug || '').toLowerCase().trim();
  const slug = page.deletedAt ? rawSlug.replace(/__deleted__\d+$/, '') : rawSlug;
  const path = getPageDisplayPath(page).toLowerCase().trim();

  if (slug === 'services' || slug === 'service' || path.startsWith('/services') || page.template === 'service-page') {
    return 'service';
  }

  return coreSiteSlugs.has(slug) ? 'site' : 'landing';
}
