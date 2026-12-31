import React, { useState, useEffect } from 'react';
import { FaInstagram, FaTwitter, FaFacebookF, FaLinkedinIn } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import logo from '../../assets/logos/logo2.svg';
import apiClient from '../../api/client';
import { footerLegalLinkFields, getFooterLegalLinks, isSafeLegalLinkUrl, placeFooterDisclaimer } from '../../config/footerLegalLinks';
import { defaultFooterData, isSafeFooterLink } from '../../config/footerDefaults';

const defaultCompanyLinks = [
  { label: "About Us", url: "/about" },
  { label: "Services", url: "/services" },
  { label: "Careers", url: "/careers" },
  { label: "Our Team", url: "/team" },
  { label: "Blog", url: "/blog" },
  { label: "Contact Us", url: "/contact" }
];

const defaultSupportLinks = [
  { label: "Our Project", url: "/projects" },
  { label: "Partners", url: "/partners" },
  { label: "Partners Program", url: "/partners-program" },
  { label: "Affiliate Program", url: "/affiliate-program" },
  { label: "Support Center", url: "/support" }
];

const Footer = ({ data, preview = false }) => {
  const hasSnapshot = data !== undefined && data !== null;
  const [normalData, setNormalData] = useState(null);
  const footerData = hasSnapshot ? data : normalData;

  useEffect(() => {
    if (hasSnapshot) return;
    let active = true;
    setNormalData(null);
    const fetchFooter = async () => {
      try {
        const res = await apiClient.get("/cms/section/homepage_footer");
        if (active && res.data?.success && res.data?.data?.content) {
          setNormalData(res.data.data.content);
        }
      } catch (error) {
        if (active) console.error('Failed to fetch footer settings:', error);
      }
    };
    fetchFooter();
    return () => { active = false; };
  }, [hasSnapshot]);

  const description = footerData?.description || "We transform your vision into beautifully crafted spaces.";
  const locationHeading = footerData?.locationHeading?.trim() || defaultFooterData.locationHeading;
  const address = footerData?.address || "Office: AG 40 , Sector II, Salt Lake City,\nKolkata: 700091";
  const formattedAddress = address.replace(/\n/g, ' ');
  const phone = footerData?.phone || "+91 9831-637-409";
  const email = footerData?.email || "Subhaakritee@Hotmail.Com";
  
  const instagram = footerData?.instagram || "https://www.instagram.com/subhaakritee_design";
  const twitter = footerData?.twitter || "https://x.com/subhaakrite";
  const facebook = footerData?.facebook || "https://www.facebook.com/subhaakritee";
  const linkedin = footerData?.linkedin || "https://www.linkedin.com/company/subhaakritee/";

  const linksTitle1 = footerData?.linksTitle1 || "Support";
  const linksTitle2 = footerData?.linksTitle2 || "Company";

  const { links1, links2, legalLinks: footerLegalLinks } = placeFooterDisclaimer({
    links1: footerData?.links1 || defaultSupportLinks,
    links2: footerData?.links2 || defaultCompanyLinks,
    legalLinks: getFooterLegalLinks(footerData),
  });
  const legalLinks = footerLegalLinks
    .map(({ label, url }, index) => ({
      key: index,
      label: label.trim(),
      url: url.trim(),
    }))
    .filter(({ label, url }) => label && isSafeLegalLinkUrl(url));
  const legalUrls = new Set([
    ...footerLegalLinkFields.map(({ previousUrl }) => previousUrl),
    ...legalLinks.map(({ url }) => url),
  ]);

  const linkColumns = [
    { key: 'company', title: linksTitle2, links: links2 },
    { key: 'support', title: linksTitle1, links: links1 }
  ];
  if (footerData?.reverseLinkColumns) linkColumns.reverse();

  const developerCreditUrl = footerData?.developerCreditUrl;
  const showDeveloperLink = developerCreditUrl && (!hasSnapshot || isSafeFooterLink(developerCreditUrl, true));
  const copyrightText = footerData?.copyrightText || `Copyright Subhaakritee - All Rights Reserved.`;

  const handleLinkClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderLink = (link, idx) => {
    if (!link || (hasSnapshot && !isSafeFooterLink(link.url))) return null;
    const isExternal = link.url?.startsWith('http');
    return (
      <li key={idx}>
        {isExternal ? (
          <a 
            href={link.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="hover:text-[#ffc300] inline-block transition-colors duration-300 ease-in-out"
          >
            {link.label}
          </a>
        ) : (
          <Link 
            to={link.url} 
            onClick={handleLinkClick}
            className="hover:text-[#ffc300] inline-block transition-colors duration-300 ease-in-out"
          >
            {link.label}
          </Link>
        )}
      </li>
    );
  };

  return (
    <footer onClickCapture={preview ? event => event.preventDefault() : undefined} className="bg-zinc-950 text-white pt-14 sm:pt-20 pb-8 px-6 text-left">
      <div className="container mx-auto max-w-7xl">
        {/* Top Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 lg:gap-8 mb-12 sm:mb-16">
          
          {/* Column 1: Logo & Info */}
          <div className="col-span-2 lg:col-span-1 flex flex-col sm:flex-row lg:flex-col items-start justify-between gap-4 sm:gap-6">
            <Link to="/" onClick={handleLinkClick} className="flex items-center cursor-pointer transition-transform hover:scale-105 shrink-0">
              <img 
                src={logo} 
                alt="Subhaakritee Logo" 
                className="h-9 sm:h-10 md:h-12 w-auto object-contain" 
              />
            </Link>
            
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-[280px] font-light">
              {description}
            </p>
            
            <div className="space-y-1 sm:space-y-1.5 shrink-0 mb-5">
              <h4 className="text-xs sm:text-sm font-semibold tracking-wider text-gray-200 uppercase">{locationHeading}</h4>
              <p className="text-gray-400 text-xs leading-relaxed max-w-[240px] font-light">
                {formattedAddress}
              </p>
            </div>
          </div>

          {linkColumns.map(({ key, title, links }, index) => (
            <div key={key} className={`col-span-1 flex flex-col items-start text-left ${index === 0 ? 'lg:pl-4 ml-15' : 'ml-14'}`}>
              <h4 className="text-xs sm:text-sm font-semibold tracking-wider text-gray-200 uppercase mb-3 sm:mb-4">{title}</h4>
              <ul className="space-y-2.5 sm:space-y-3 text-gray-400 font-light text-xs sm:text-sm flex flex-col items-start">
                {links.filter(link => !legalUrls.has(link.url)).map(renderLink)}
              </ul>
            </div>
          ))}

          {/* Column 4: Contact & Socials */}
          <div className="col-span-2 lg:col-span-1 space-y-5 sm:space-y-6 flex flex-col items-center text-center lg:items-start lg:text-left pt-2 sm:pt-0">
            <div>
              <h4 className="text-xs sm:text-sm font-semibold tracking-wider text-gray-200 uppercase mb-2">Contact</h4>
              <a 
                href={`tel:${phone.replace(/[^0-9+]/g, '')}`} 
                className="block text-base sm:text-sm lg:text-xl font-medium text-white hover:text-[#ffc300] transition-colors cursor-pointer whitespace-nowrap mb-1"
              >
                {phone}
              </a>
              <a 
                href={`mailto:${email}`} 
                className="text-[#ffc300] text-xs sm:text-sm font-light hover:text-[#ffcb00] transition-colors break-all"
              >
                {email}
              </a>
              {hasSnapshot && footerData?.phone2 && (
                <a href={`tel:${footerData.phone2.replace(/[^0-9+]/g, '')}`} className="block text-xs sm:text-sm text-white hover:text-[#ffc300] mt-2">{footerData.phone2}</a>
              )}
              {hasSnapshot && footerData?.email2 && (
                <a href={`mailto:${footerData.email2}`} className="block text-xs sm:text-sm text-[#ffc300] break-all mt-1">{footerData.email2}</a>
              )}
            </div>
            
            <div className="flex justify-center lg:justify-start">
              <div className="flex space-x-3 sm:space-x-4">
                {(!hasSnapshot || isSafeFooterLink(instagram, true)) && (
                <a href={instagram} target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-[#ffc300] hover:border-[#ffc300] transition-all hover:-translate-y-1 group" aria-label="Instagram">
                  <FaInstagram className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                </a>
                )}
                {(!hasSnapshot || isSafeFooterLink(twitter, true)) && (
                <a href={twitter} target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-[#ffc300] hover:border-[#ffc300] transition-all hover:-translate-y-1 group" aria-label="Twitter">
                  <FaTwitter className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                </a>
                )}
                {(!hasSnapshot || isSafeFooterLink(facebook, true)) && (
                <a href={facebook} target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-[#ffc300] hover:border-[#ffc300] transition-all hover:-translate-y-1 group" aria-label="Facebook">
                  <FaFacebookF className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                </a>
                )}
                {(!hasSnapshot || isSafeFooterLink(linkedin, true)) && (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-[#ffc300] hover:border-[#ffc300] transition-all hover:-translate-y-1 group" aria-label="LinkedIn">
                  <FaLinkedinIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 group-hover:text-white transition-colors" />
                </a>
                )}
              </div>
            </div>
          </div>
          
        </div>

        {/* Bottom Section: Copyright */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap justify-between items-center pt-6 sm:pt-8 border-t border-zinc-800/50 text-[11px] sm:text-xs text-gray-500 font-light gap-x-6 gap-y-3 text-center sm:text-left">
          <p>&copy; {new Date().getFullYear()} {copyrightText}</p>
          {legalLinks.length > 0 && (
            <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              {legalLinks.map(({ key, label, url }) => (
                /^https?:\/\//i.test(url) ? (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-[#ffc300] transition-colors break-words">
                    {label}
                  </a>
                ) : (
                  <Link key={key} to={url} onClick={handleLinkClick} className="text-gray-300 hover:text-[#ffc300] transition-colors break-words">
                    {label}
                  </Link>
                )
              ))}
            </nav>
          )}
          <p className="flex items-center gap-1">
            Designed &amp; Developed By{' '}
            {showDeveloperLink ? (
              <a href={developerCreditUrl} className="text-gray-300 font-medium hover:text-white transition-colors">IdeaptDigital</a>
            ) : (
              <span className="font-medium text-gray-300">IdeaptDigital</span>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
