import React from 'react';
import DynamicFormRenderer from '../dynamic-forms/DynamicFormRenderer';
import { resolveAssetUrl } from '../../utils/assetResolver';
import OfficeNetwork from './OfficeNetwork';

const ContactInfoBlock = ({
  badgeText,
  title,
  supportTitle,
  supportPhone,
  supportEmail,
  workspaceImage,
  mapIframeUrl,
  formId,
  showOfficeNetwork,
  officeNetworkTitle,
  offices,
  contactInformationTitle,
  contactInformationDescription,
  contactPhones,
  contactEmails,
  websiteUrl,
  preview = false
}) => {
  // Iframe URL Extractor
  const getSafeMapUrl = (input) => {
    if (!input) return '';
    if (input.includes('<iframe')) {
      const match = input.match(/src="([^"]+)"/);
      return match ? match[1] : '';
    }
    return input;
  };
  const finalMapUrl = getSafeMapUrl(mapIframeUrl);

  // For rendering highlighted title
  const renderTitle = (titleText) => {
    if (!titleText) return null;
    const parts = titleText.split(/(\[[^\]]+\])/g);
    return parts.map((part, index) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        return (
          <span key={index} className="text-[#ffc300]">
            {part.slice(1, -1).split(/\\n|\n/).map((line, lIdx, arr) => (
              <React.Fragment key={lIdx}>
                {line}
                {lIdx < arr.length - 1 && <br className="hidden md:block" />}
              </React.Fragment>
            ))}
          </span>
        );
      }
      return part.split(/\\n|\n/).map((line, lIdx, arr) => (
        <React.Fragment key={lIdx}>
          {line}
          {lIdx < arr.length - 1 && <br className="hidden md:block" />}
        </React.Fragment>
      ));
    });
  };

  return (
    <section className="pt-20 md:pt-28 pb-0 bg-white font-helvetica flex flex-col">
      <div className="container mx-auto px-6 md:px-8 max-w-7xl">
        
        {/* Header Section */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2.5fr] gap-8 lg:gap-12 items-start mb-16 lg:mb-24">
          <div className="fadeInLeft shrink-0">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 lg:ml-13 rounded-full border border-gray-300">
              <span className="w-2 h-2 rounded-full bg-[#f97316]"></span>
              <span className="text-[10px] text-gray-600 uppercase tracking-widest font-medium">
                {badgeText || 'GET IN TOUCH'}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-start text-left opal-move-up w-full lg:ml-20">
            <h2 className="text-4xl md:text-5xl lg:text-[54px] xl:text-[56px] font-bold text-gray-950 leading-[1.12] tracking-tight font-helvetica w-full">
              {renderTitle(title || "Have a Project In [Mind? Let's]\n[Make] It Happen.")}
            </h2>
          </div>
        </div>

        {/* Support Section */}
        <div className="mb-8 lg:mb-12 fadeInLeft">
          <div className="flex flex-col items-start text-left">
            <h4 className="text-[15px] font-bold text-gray-900 mb-3 md:mb-4">
              {supportTitle || 'Support'}
            </h4>

            <p className="text-gray-900 font-bold text-[15px] mb-1">
              {supportPhone || '+91 9831-637-409'}
            </p>

            <a
              href={`mailto:${supportEmail || 'Subhaakritee@Hotmail.Com'}`}
              className="text-gray-600 text-[15px] hover:text-[#ffc300] transition-colors break-all"
            >
              {supportEmail || 'Subhaakritee@Hotmail.Com'}
            </a>
          </div>
        </div>

        {/* Image and Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-stretch pb-8 md:pb-12">
          
          <div className="w-full h-[400px] lg:h-full min-h-[450px] lg:min-h-[500px] rounded-[2.3rem] overflow-hidden fadeInLeft">
            <img 
              src={resolveAssetUrl(workspaceImage, '/default-workspace.png')} 
              alt="Our Workspace" 
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" 
            />
          </div>
          <div className="bg-white fadeInRight flex flex-col justify-center h-full">
            <DynamicFormRenderer formId={formId || undefined} preview={preview} />
          </div>
        </div>
      </div>
      
      {/* Office Network & Contact Information */}
      <OfficeNetwork
        showOfficeNetwork={showOfficeNetwork}
        officeNetworkTitle={officeNetworkTitle}
        offices={offices}
        contactInformationTitle={contactInformationTitle}
        contactInformationDescription={contactInformationDescription}
        contactPhones={contactPhones}
        contactEmails={contactEmails}
        websiteUrl={websiteUrl}
      />

      {/* Map Iframe */}
      <div className="w-full h-[400px] md:h-[500px] lg:h-[600px] opal-move-up mt-8 md:mt-12 bg-zinc-100">
        {finalMapUrl ? (
          <iframe 
            src={finalMapUrl} 
            className="w-full h-full border-0" 
            allowFullScreen 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Office Location Map"
          ></iframe>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-400">
            No Map URL Provided
          </div>
        )}
      </div>
    </section>
  );
};

export default ContactInfoBlock;