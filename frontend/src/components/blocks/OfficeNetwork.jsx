import React from 'react';
import { MapPin, Phone, Mail, Globe } from 'lucide-react';

const OfficeNetwork = ({
  showOfficeNetwork = true,
  officeNetworkTitle = 'Our Office Network',
  offices = [],
  contactInformationTitle = 'Contact Information',
  contactInformationDescription = '',
  contactPhones = [],
  contactEmails = [],
  websiteUrl = ''
}) => {
  if (!showOfficeNetwork) return null;

  const officeList = Array.isArray(offices)
    ? offices.filter(item => item?.title || item?.address)
    : [];

  const phoneList = Array.isArray(contactPhones)
    ? contactPhones.filter(item => item?.number?.trim())
    : [];

  const emailList = Array.isArray(contactEmails)
    ? contactEmails.filter(item => item?.email?.trim())
    : [];

  const getPhoneLink = (number) =>
    `tel:${number.replace(/[^\d+]/g, '')}`;

  const safeWebsiteUrl = /^https?:\/\//i.test(websiteUrl)
    ? websiteUrl
    : '';

  const hasContactInformation =
    phoneList.length > 0 ||
    emailList.length > 0 ||
    safeWebsiteUrl;

  if (!officeList.length && !hasContactInformation) {
    return null;
  }

  const iconClass =
    'w-11 h-11 rounded-full bg-[#ffc300]/10 flex items-center justify-center shrink-0';

  return (
    <section className="w-full bg-white font-helvetica">
      <div className="container mx-auto px-6 md:px-8 max-w-7xl py-10 md:py-16">

        {/* Office Network */}
        {officeList.length > 0 && (
          <div>
            {officeNetworkTitle && (
              <h2 className="text-3xl md:text-4xl font-bold text-gray-950 tracking-tight mb-10 md:mb-14">
                {officeNetworkTitle}
              </h2>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 md:gap-y-14">
              {officeList.map((office, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4"
                >
                  <div className={iconClass}>
                    <MapPin className="w-5 h-5 text-[#c99700]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl md:text-[22px] font-semibold text-gray-900 mb-3 leading-snug">
                      {office.title}
                    </h3>

                    {office.companyName && (
                      <p className="text-[15px] font-medium text-gray-800 mb-1">
                        {office.companyName}
                      </p>
                    )}

                    {office.address && (
                      <p className="text-sm md:text-[15px] text-gray-600 leading-[1.8] whitespace-pre-line">
                        {office.address}
                      </p>
                    )}

                    {office.phone && (
                      <a
                        href={getPhoneLink(office.phone)}
                        className="inline-flex items-center gap-2 mt-4 text-[15px] font-medium text-gray-900 hover:text-[#c99700] transition-colors"
                      >
                        <Phone className="w-4 h-4 text-[#c99700]" />
                        {office.phone}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Information */}
        {hasContactInformation && (
          <div
            className={
              officeList.length > 0
                ? 'mt-12 md:mt-16 pt-12 border-t border-[#ffc300]/50'
                : ''
            }
          >
            {contactInformationTitle && (
              <h2 className="text-3xl md:text-4xl font-bold text-gray-950 tracking-tight mb-4">
                {contactInformationTitle}
              </h2>
            )}

            {contactInformationDescription && (
              <p className="text-sm md:text-base text-gray-600 leading-relaxed mb-10 whitespace-pre-line">
                {contactInformationDescription}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">

              {/* Phone Numbers */}
              {phoneList.length > 0 && (
                <div className="flex items-start gap-4">
                  <div className={iconClass}>
                    <Phone className="w-5 h-5 text-[#c99700]" />
                  </div>

                  <div className="flex flex-col gap-2 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Phone
                    </h3>

                    {phoneList.map((item, index) => (
                      <a
                        key={index}
                        href={getPhoneLink(item.number)}
                        className="text-[15px] text-gray-600 hover:text-[#c99700] transition-colors"
                      >
                        {item.number}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Email Addresses */}
              {emailList.length > 0 && (
                <div className="flex items-start gap-4">
                  <div className={iconClass}>
                    <Mail className="w-5 h-5 text-[#c99700]" />
                  </div>

                  <div className="flex flex-col gap-2 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Email
                    </h3>

                    {emailList.map((item, index) => (
                      <a
                        key={index}
                        href={`mailto:${item.email}`}
                        className="text-[15px] text-gray-600 hover:text-[#c99700] transition-colors break-all"
                      >
                        {item.email}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Website */}
              {safeWebsiteUrl && (
                <div className="flex items-start gap-4">
                  <div className={iconClass}>
                    <Globe className="w-5 h-5 text-[#c99700]" />
                  </div>

                  <div className="flex flex-col gap-2 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      Website
                    </h3>

                    <a
                      href={safeWebsiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[15px] text-gray-600 hover:text-[#c99700] transition-colors break-all"
                    >
                      {safeWebsiteUrl.replace(/^https?:\/\//i, '')}
                    </a>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default OfficeNetwork;