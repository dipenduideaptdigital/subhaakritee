import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { defaultHeaderLogo } from '../../config/headerSettings';
import { resolveAssetUrl } from '../../utils/assetResolver';

export function HeaderLogo({ settings }) {
  return (
    <Link to="/" className="shrink-0">
      <img
        src={resolveAssetUrl(settings.logoImage, defaultHeaderLogo)}
        alt={settings.logoAlt}
        onError={(event) => {
          if (event.currentTarget.getAttribute('src') !== defaultHeaderLogo) event.currentTarget.src = defaultHeaderLogo;
        }}
        className="h-10 w-auto max-w-[45vw] object-contain md:h-12 lg:max-w-44 xl:max-w-56 2xl:max-w-64"
      />
    </Link>
  );
}

export function HeaderMobileMenu({ label, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();
  const drawerId = useId();
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const closeMenu = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = (event) => {
      if (event.matches) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeMenu();
    };

    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    desktop.addEventListener('change', closeOnDesktop);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener('change', closeOnDesktop);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen, closeMenu]);

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={drawerId}
        className="rounded-full border border-white/10 bg-black/25 p-2.5 text-white backdrop-blur-md transition-colors hover:bg-black/35"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {isOpen && (
        <div aria-hidden="true" onClick={closeMenu} className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" />
      )}

      <div
        id={drawerId}
        className={`fixed inset-y-0 right-0 z-50 flex w-[min(100%,280px)] flex-col overflow-y-auto border-l border-white/10 bg-zinc-950/75 p-6 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out sm:w-80 ${
          isOpen ? 'visible translate-x-0' : 'invisible translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/5 pb-4">
          <span className="break-words text-lg font-bold text-white">{label}</span>
          <button
            ref={closeRef}
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="shrink-0 rounded-full border border-white/10 bg-white/5 p-1.5 text-white transition-colors hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {isOpen && children(closeMenu)}
      </div>
    </div>
  );
}
