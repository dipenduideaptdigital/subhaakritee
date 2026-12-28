import { getFooterLegalLinks } from './footerLegalLinks';

// These are the existing normal footer's visual defaults, not a global setting.
export const defaultFooterData = {
  description: 'We transform your vision into beautifully crafted spaces.',
  locationHeading: 'Kolkata',
  address: 'Office: AG 40 , Sector II, Salt Lake City,\nKolkata: 700091',
  phone: '+91 9831-637-409',
  phone2: '',
  email: 'Subhaakritee@Hotmail.Com',
  email2: '',
  instagram: 'https://www.instagram.com/subhaakritee_design',
  twitter: 'https://x.com/subhaakrite',
  facebook: 'https://www.facebook.com/subhaakritee',
  linkedin: 'https://www.linkedin.com/company/subhaakritee/',
  copyrightText: 'Copyright Subhaakritee - All Rights Reserved.',
  developerCreditUrl: '',
  privacyPolicyName: 'Privacy Policy',
  privacyPolicyUrl: '',
  termsAndConditionsName: 'Terms & Conditions',
  termsAndConditionsUrl: '',
  linksTitle1: 'Support',
  linksTitle2: 'Company',
  reverseLinkColumns: false,
  links1: [
    { label: 'Our Project', url: '/projects' },
    { label: 'Partners', url: '/partners' },
    { label: 'Partners Program', url: '/partners-program' },
    { label: 'Affiliate Program', url: '/affiliate-program' },
    { label: 'Support Center', url: '/support' }
  ],
  links2: [
    { label: 'About Us', url: '/about' },
    { label: 'Services', url: '/services' },
    { label: 'Careers', url: '/careers' },
    { label: 'Our Team', url: '/team' },
    { label: 'Blog', url: '/blog' },
    { label: 'Contact Us', url: '/contact' }
  ],
};

export const hasPageFooter = content => Boolean(
  content?.footer && typeof content.footer === 'object' && !Array.isArray(content.footer)
);

export function makeFooterSnapshot(content = {}) {
  const result = {};
  for (const [key, fallback] of Object.entries(defaultFooterData)) {
    if (Array.isArray(fallback)) {
      result[key] = structuredClone(Array.isArray(content?.[key]) ? content[key] : fallback);
    } else if (typeof fallback === 'boolean') {
      result[key] = typeof content?.[key] === 'boolean' ? content[key] : fallback;
    } else {
      result[key] = typeof content?.[key] === 'string' ? content[key] : fallback;
    }
  }
  result.legalLinks = getFooterLegalLinks(content);
  return result;
}

export const isSafeFooterLink = (value, externalOnly = false) => {
  if (typeof value !== 'string' || !value || /[\\\u0000-\u0020\u007f]/.test(value)) return false;
  if (/^https?:\/\//i.test(value)) {
    try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
  }
  return !externalOnly && !value.startsWith('//') && !/^[a-z][a-z0-9+.-]*:/i.test(value);
};

// New landing pages inherit the exact *rendered* normal footer by default.
export function snapshotFromNormal(content = {}) {
  const snapshot = makeFooterSnapshot(content);
  for (const key of ['description', 'locationHeading', 'address', 'phone', 'email', 'instagram', 'twitter', 'facebook', 'linkedin', 'linksTitle1', 'linksTitle2', 'copyrightText']) {
    snapshot[key] = snapshot[key] || defaultFooterData[key];
  }
  // Existing normal Footer does not display secondary phone/email.
  snapshot.phone2 = '';
  snapshot.email2 = '';
  return snapshot;
}