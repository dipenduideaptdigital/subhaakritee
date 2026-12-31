export const footerLegalLinkFields = [
  {
    nameField: 'privacyPolicyName',
    urlField: 'privacyPolicyUrl',
    defaultName: 'Privacy Policy',
    previousUrl: '/privacy-policy',
  },
  {
    nameField: 'termsAndConditionsName',
    urlField: 'termsAndConditionsUrl',
    defaultName: 'Terms & Conditions',
    previousUrl: '/terms',
  },
];

export const MAX_LEGAL_LINKS = 20;
export function getFooterLegalLinks(content) {
  if (Array.isArray(content?.legalLinks)) {
    return content.legalLinks.map(link => ({
      label: typeof link?.label === 'string' ? link.label : '',
      url: typeof link?.url === 'string' ? link.url : '',
    }));
  }

  return footerLegalLinkFields.map(({ nameField, urlField, defaultName }) => ({
    label: typeof content?.[nameField] === 'string' ? content[nameField] : defaultName,
    url: typeof content?.[urlField] === 'string' ? content[urlField] : '',
  }));
}

export function isSafeLegalLinkUrl(value) {
  if (typeof value !== 'string') return false;
  const url = value.trim();
  if (!url || /[\\\u0000-\u0020\u007f]/.test(url)) return false;

  if (url.startsWith('/')) return !url.startsWith('//');

  if (!/^https?:\/\//i.test(url)) return false;
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

export function placeFooterDisclaimer({ links1, links2, legalLinks }) {
  const isDisclaimer = link => link?.label?.trim().toLowerCase() === 'disclaimer'
    || /^\/disclaimer\/?(?:[?#].*)?$/i.test(link?.url?.trim() || '');
  const hasDestination = link => isDisclaimer(link) && link.label?.trim() && isSafeLegalLinkUrl(link.url);
  const disclaimer = legalLinks.find(hasDestination) || links2.find(hasDestination) || links1.find(hasDestination);
  if (!disclaimer) return { links1, links2, legalLinks };

  const legalIndex = legalLinks.indexOf(disclaimer);
  const bottomLinks = legalLinks.filter((link, index) => !isDisclaimer(link) || index === legalIndex);
  if (legalIndex === -1) bottomLinks.push({ label: disclaimer.label.trim(), url: disclaimer.url.trim() });

  return {
    links1: links1.filter(link => !isDisclaimer(link)),
    links2: links2.filter(link => !isDisclaimer(link)),
    legalLinks: bottomLinks,
  };
}

export function validateFooterLegalLinks(links) {
  if (!Array.isArray(links)) return 'Legal links must be a list.';
  if (links.length > MAX_LEGAL_LINKS) return `Add at most ${MAX_LEGAL_LINKS} legal links.`;

  for (const [index, link] of links.entries()) {
    if (typeof link?.label !== 'string' || typeof link?.url !== 'string') {
      return `Legal link ${index + 1} is invalid.`;
    }
    const label = link.label.trim();
    const url = link.url.trim();
    if (label.length > 100 || url.length > 2048) {
      return `Legal link ${index + 1}: name must be at most 100 and URL at most 2048 characters.`;
    }
    if (url && !isSafeLegalLinkUrl(url)) {
      return `Legal link ${index + 1}: enter an internal page path or full HTTP(S) URL.`;
    }
  }
  return '';
}

