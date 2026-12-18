export { default as defaultHeaderLogo } from '../assets/logos/logo2.svg';

export const headerSettingsEndpoint = '/cms/section/global_header';

export const defaultHeaderSettings = {
  logoImage: '',
  logoAlt: 'Subhaakritee Logo',
  phoneLabel: 'Contact Us',
  phoneNumber: '+91 9831-637-409',
  mobileMenuLabel: 'Menu',
  mainCtaLabel: 'Get A Quote!',
  mainMenu: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'projects', label: 'Projects' },
    { id: 'blog', label: 'Blog' },
    { id: 'contact', label: 'Contact Us' },
  ],
};

function mergeMenu(savedMenu, defaultMenu) {
  if (!Array.isArray(savedMenu)) return defaultMenu;

  const remaining = new Map(defaultMenu.map(item => [item.id, item]));
  const ordered = [];
  for (const item of savedMenu) {
    const fallback = remaining.get(item?.id);
    if (!fallback) continue;
    const label = typeof item.label === 'string' ? item.label.trim() : '';
    ordered.push({ ...fallback, label: label || fallback.label });
    remaining.delete(item.id);
  }

  return [...ordered, ...remaining.values()];
}

export function mergeHeaderSettings(content) {
  const settings = { ...defaultHeaderSettings };
  for (const key of Object.keys(settings)) {
    if (typeof content?.[key] === 'string') settings[key] = content[key];
  }
  settings.mainMenu = mergeMenu(content?.mainMenu, defaultHeaderSettings.mainMenu);
  return settings;
}
