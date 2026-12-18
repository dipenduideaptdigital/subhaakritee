import React, { useEffect, useState } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { pagesApi } from '../../api/pages';
import useHeaderSettings from '../../hooks/useHeaderSettings';
import { isContactCtaLabel } from '../../utils/contactCta';
import { HeaderLogo, HeaderMobileMenu } from './HeaderControls';

const menuPaths = {
  home: '/',
  about: '/about',
  projects: '/projects',
  blog: '/blog',
  contact: '/contact',
};

const desktopLinkClass = 'break-words py-2 transition-colors hover:text-[#ffc300] aria-[current=page]:text-[#ffc300]';
const mobileLinkClass = 'break-words py-1 text-[17px] font-semibold text-white/90 transition-colors hover:text-[#ffc300] aria-[current=page]:text-[#ffc300]';
const quoteClass = 'rounded-full bg-[#ffc300] text-center font-bold text-black shadow-lg transition-all hover:bg-[#e6b000] hover:shadow-[#ffc300]/40 [overflow-wrap:anywhere]';

function HeaderPhone({ label, number }) {
  if (!number) return null;

  const dialNumber = number.replace(/[^\d+]/g, '');
  return (
    <a href={`tel:${dialNumber}`} className="flex min-w-0 items-center gap-3 hover:text-[#ffc300]">
      <Phone aria-hidden="true" className="h-5 w-5 shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="break-words text-xs font-semibold">{label}</span>
        <span className="text-[10px] opacity-80">{number}</span>
      </span>
    </a>
  );
}

function HeaderQuote({ label, className, onClose }) {
  if (isContactCtaLabel(label)) {
    return <Link to="/contact" onClick={onClose} className={className}>{label}</Link>;
  }

  const openQuote = () => {
    onClose?.();
    window.dispatchEvent(new Event('open-consultation-modal'));
  };

  return <button type="button" onClick={openQuote} className={className}>{label}</button>;
}

function ServiceLinks({ pages, className, onClick }) {
  return pages.map(page => (
    <Link key={page.id} to={page.fullPath} onClick={onClick} className={className}>
      {page.title}
    </Link>
  ));
}

function MobileServices({ label, pages, active, closeMenu }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded(open => !open)}
        aria-expanded={expanded}
        className={`flex w-full items-center justify-between gap-2 text-left ${mobileLinkClass} ${active ? 'text-[#ffc300]' : ''}`}
      >
        <span className="min-w-0">{label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 opacity-70 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && (
        <div className="mt-2 flex flex-col gap-3 rounded-lg border-l border-white/5 bg-white/5 py-2 pl-4 pr-2">
          <ServiceLinks pages={pages} onClick={closeMenu} className="break-words text-sm font-medium text-gray-300 hover:text-[#ffc300]" />
          {pages.length === 0 && <span className="text-xs italic text-gray-400">No services available</span>}
        </div>
      )}
    </div>
  );
}

const Navbar = () => {
  const settings = useHeaderSettings();
  const [servicePages, setServicePages] = useState([]);
  const { pathname } = useLocation();
  const servicesActive = pathname === '/services' || pathname.startsWith('/services/');

  useEffect(() => {
    let active = true;

    pagesApi.getPublicPages()
      .then(response => {
        if (active) {
          setServicePages((response.data || []).filter(page =>
            page.fullPath?.startsWith('/services/') && page.showInMenu !== false
          ));
        }
      })
      .catch(error => {
        if (active) console.error('Failed to load navbar service pages:', error);
      });

    return () => { active = false; };
  }, [pathname]);

  return (
    <nav aria-label="Main navigation" className="absolute inset-x-0 top-0 z-50 flex items-center justify-between gap-4 bg-gradient-to-b from-black/50 to-transparent px-5 py-6 text-white sm:px-8">
      <HeaderLogo settings={settings} />

      <div className="hidden min-w-0 items-center gap-x-4 text-base font-light lg:flex xl:gap-x-8 2xl:gap-x-12">
        {settings.mainMenu.filter(item => item.id !== 'home').map(item => (
          item.id === 'services' ? (
            <div key={item.id} className="group relative min-w-0">
              <button
                type="button"
                className={`flex items-center gap-1 text-left ${desktopLinkClass} ${servicesActive ? 'text-[#ffc300]' : ''}`}
              >
                <span className="min-w-0">{item.label}</span>
                <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
              </button>
              <div className="invisible absolute left-0 top-full w-56 pt-2 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="max-h-[55vh] overflow-y-auto rounded-xl border border-gray-100 bg-white py-2 font-normal text-gray-800 shadow-xl">
                  <ServiceLinks pages={servicePages} className="block break-words px-4 py-2 text-sm transition-colors hover:bg-gray-50 hover:text-primary" />
                  {servicePages.length === 0 && <p className="px-4 py-2 text-sm italic text-gray-500">No specific services added yet</p>}
                </div>
              </div>
            </div>
          ) : (
            <NavLink key={item.id} to={menuPaths[item.id]} className={`min-w-0 ${desktopLinkClass}`}>{item.label}</NavLink>
          )
        ))}
      </div>

      <div className="hidden min-w-0 items-center gap-4 md:flex xl:gap-6">
        <HeaderPhone label={settings.phoneLabel} number={settings.phoneNumber} />
        <HeaderQuote label={settings.mainCtaLabel} className={`px-4 py-2.5 text-sm xl:px-6 ${quoteClass}`} />
      </div>

      <HeaderMobileMenu label={settings.mobileMenuLabel}>
        {closeMenu => (
          <>
            <div className="flex flex-col gap-3">
              {settings.mainMenu.map(item => (
                item.id === 'services' ? (
                  <MobileServices key={item.id} label={item.label} pages={servicePages} active={servicesActive} closeMenu={closeMenu} />
                ) : (
                  <NavLink key={item.id} to={menuPaths[item.id]} onClick={closeMenu} className={mobileLinkClass}>{item.label}</NavLink>
                )
              ))}
            </div>
            <div className="mt-auto space-y-4 pt-6">
              <HeaderPhone label={settings.phoneLabel} number={settings.phoneNumber} />
              <HeaderQuote label={settings.mainCtaLabel} onClose={closeMenu} className={`block w-full px-3 py-3 text-[15px] ${quoteClass}`} />
            </div>
          </>
        )}
      </HeaderMobileMenu>
    </nav>
  );
};

export default Navbar;
