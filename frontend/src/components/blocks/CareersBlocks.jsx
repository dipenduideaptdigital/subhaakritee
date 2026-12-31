import React, { useId } from 'react';
import { ArrowUpRight, Mail, Minus, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import interiorImage from '../../assets/aboutUs/Banner.png';
import { isSafeFooterLink } from '../../config/footerDefaults';
import AboutBannerBlock from './AboutBannerBlock';

const emailLink = (email, subject) =>
  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : undefined;

export function CareersHero({ title, backgroundImage }) {
  return (
    <AboutBannerBlock
      title={title || 'Careers'}
      breadcrumbText="Careers"
      backgroundImage={backgroundImage}
      fallbackImage={interiorImage}
      accentSeparator
    />
  );
}

export function CareersValues({ title, description, buttonText, buttonLink, values = [] }) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:px-10 sm:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-16"
    >
      <div>
        <h2 id={headingId} className="font-['Montserrat',sans-serif] text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md leading-relaxed text-zinc-600">{description}</p>
        {buttonText && isSafeFooterLink(buttonLink) && (
          <Link
            to={buttonLink}
            className="mt-5 inline-flex items-center gap-2 font-semibold text-zinc-950 underline decoration-primary decoration-2 underline-offset-4 hover:decoration-zinc-950"
          >
            {buttonText} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
        {values.map((value, index) => (
          <li key={index} className="py-6">
            <h3 className="text-xl font-semibold text-zinc-950">{value.title}</h3>
            <p className="mt-1 leading-relaxed text-zinc-600">{value.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PositionDetailsList({ heading, text = '' }) {
  const items = text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  if (!items.length) return null;

  return (
    <div className="mt-6">
      <h3 className="font-semibold text-zinc-950">{heading}</h3>
      <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed text-zinc-600">
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </div>
  );
}

export function CareersPositions({ title, description, anchor, company, location, email, emptyMessage, positions = [] }) {
  const headingId = useId();
  const listedPositions = positions.filter((position) => position.title?.trim());

  return (
    <section id={anchor || undefined} aria-labelledby={headingId} className="scroll-mt-8 border-t border-zinc-200 bg-stone-50">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-10 sm:py-20 lg:px-16">
        <h2 id={headingId} className="font-['Montserrat',sans-serif] text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          {title}
        </h2>
        {description && <p className="mt-4 leading-relaxed text-zinc-600">{description}</p>}

        {listedPositions.length > 0 ? (
          <div className="mt-8 divide-y divide-zinc-200 border border-zinc-200 bg-white">
            {listedPositions.map((position, index) => {
              const applyLink = emailLink(email, `Application: ${position.title}`);
              const applicationNote = position.applicationNote ?? 'Attach your CV before sending the email.';
              const affiliation = [company, position.location || location].filter(Boolean).join(' · ');
              return (
                <details key={index} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950 sm:px-7 sm:py-6 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="block text-xl font-semibold text-zinc-950">{position.title}</span>
                      {affiliation && <span className="mt-1 block text-sm text-zinc-600">{affiliation}</span>}
                    </span>
                    <Plus size={22} className="shrink-0 text-amber-800 group-open:hidden" aria-hidden="true" />
                    <Minus size={22} className="hidden shrink-0 text-amber-800 group-open:block" aria-hidden="true" />
                  </summary>
                  <div className="px-5 pb-6 sm:px-7">
                    {position.description && (
                      <p className="max-w-2xl whitespace-pre-line leading-relaxed text-zinc-600">{position.description}</p>
                    )}
                    <PositionDetailsList heading="Responsibilities" text={position.responsibilities} />
                    <PositionDetailsList heading="Qualifications & requirements" text={position.qualifications} />
                    {applyLink && (
                      <div className="mt-6">
                        <a
                          href={applyLink}
                          className="inline-flex items-center gap-2 bg-primary px-4 py-2.5 font-semibold text-zinc-950 transition-colors hover:bg-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950"
                        >
                          Apply for {position.title} <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                        {applicationNote && <p className="mt-3 whitespace-pre-line text-sm text-zinc-600">{applicationNote}</p>}
                      </div>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        ) : (
          emptyMessage && <p className="mt-6 text-zinc-600">{emptyMessage}</p>
        )}
      </div>
    </section>
  );
}

export function CareersApplication({ title, description, anchor, email, subject, buttonText }) {
  const headingId = useId();
  const applyLink = emailLink(email, subject || 'Career enquiry');

  return (
    <section id={anchor || undefined} aria-labelledby={headingId} className="scroll-mt-8 bg-[#f5f1e8]">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-6 py-12 sm:px-10 sm:py-16 lg:flex-row lg:items-center lg:justify-between lg:px-16">
        <div>
          <h2
            id={headingId}
            className="font-['Montserrat',sans-serif] text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl"
          >
            {title}
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-zinc-700">{description}</p>
        </div>
        {applyLink && (
          <a
            href={applyLink}
            className="inline-flex max-w-full items-center gap-3 border border-zinc-950 bg-zinc-950 px-5 py-3 font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-950"
          >
            <Mail size={18} className="shrink-0" aria-hidden="true" /> <span className="break-all">{buttonText || email}</span>
          </a>
        )}
      </div>
    </section>
  );
}
