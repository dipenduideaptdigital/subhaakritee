import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { defaultHeaderSettings } from '../../config/headerSettings';
import { HeaderLogo, HeaderMobileMenu } from './HeaderControls';

const previewLinks = [
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'process', label: 'Process' },
  { id: 'about', label: 'About' },
  { id: 'blog', label: 'Blog' },
];
const consultationLabel = 'Book A Free Consultation';
const desktopLinkClass = 'min-w-0 break-words transition-colors hover:text-[#ffc300]';
const mobileLinkClass = 'break-words py-1 text-[17px] font-semibold text-white/90 transition-colors hover:text-[#ffc300]';
const consultationClass = 'bg-primary text-center font-semibold text-white shadow-lg transition-all hover:bg-blue-600 hover:shadow-blue-500/30 [overflow-wrap:anywhere]';

const LandingNavbar = () => {
  const navigate = useNavigate();

  const handleNavClick = (event, sectionId, closeMenu) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenu?.();

    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <nav aria-label="Landing navigation" className="absolute inset-x-0 top-0 z-50 flex items-center justify-between gap-4 bg-gradient-to-b from-black/50 to-transparent px-5 py-6 font-sans text-white sm:px-8">
      <HeaderLogo settings={defaultHeaderSettings} />

      <div className="hidden min-w-0 items-center gap-x-4 text-base font-light lg:flex xl:gap-x-8 2xl:gap-x-12">
        {previewLinks.map(item => (
          <a key={item.id} href={`#${item.id}`} onClick={event => handleNavClick(event, item.id)} className={desktopLinkClass}>
            {item.label}
          </a>
        ))}
      </div>

      <Link to="/contact" className={`hidden rounded-full px-4 py-2.5 text-sm lg:inline-block xl:px-6 ${consultationClass}`}>
        {consultationLabel}
      </Link>

      <HeaderMobileMenu label="Menu">
        {closeMenu => (
          <>
            <div className="flex flex-col gap-3">
              {previewLinks.map(item => (
                <a key={item.id} href={`#${item.id}`} onClick={event => handleNavClick(event, item.id, closeMenu)} className={mobileLinkClass}>
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mt-auto pt-6">
              <Link to="/contact" onClick={closeMenu} className={`block w-full rounded-xl px-3 py-3 text-[15px] ${consultationClass}`}>
                {consultationLabel}
              </Link>
            </div>
          </>
        )}
      </HeaderMobileMenu>
    </nav>
  );
};

export default LandingNavbar;
