import React, { useEffect, useRef, useState } from 'react';
import { renderTitle } from '../../utils/titleRenderer';
import { resolveAssetUrl } from '../../utils/assetResolver';

// Import logos from assets/logos/
import aristoLogo from '../../assets/logos/aristo.png';
import spitzLogo from '../../assets/logos/spitz.png';
import faberLogo from '../../assets/logos/faber.png';
import everydayLogo from '../../assets/logos/everyday.png';
import fevicolLogo from '../../assets/logos/fevicol.png';
import urbanLogo from '../../assets/logos/urban.png';

const SCROLL_SPEED = 40; // Pixels per second

const HappyCustomers = ({ data }) => {
  const fallbackList = [
    { name: 'Aristo', logo: aristoLogo, heightClass: 'h-11 md:h-[44px]' },
    { name: 'Spitze', logo: spitzLogo, heightClass: 'h-12 md:h-[48px]' },
    { name: 'Faber', logo: faberLogo, heightClass: 'h-11 md:h-[44px]' },
    { name: 'Everyday', logo: everydayLogo, heightClass: 'h-12 md:h-[48px]' },
    { name: 'Fevicol', logo: fevicolLogo, heightClass: 'h-[54px] md:h-[60px]' },
    { name: 'Urban Ladder', logo: urbanLogo, heightClass: 'h-11 md:h-[44px]' },
  ];

  const partnersList = data?.partners?.length > 0 
    ? data.partners.map((p, idx) => ({
        name: p.name || `Partner ${idx + 1}`,
        logo: resolveAssetUrl(p.logo, fallbackList[idx % fallbackList.length].logo),
        heightClass: p.heightClass || 'h-11 md:h-[44px]'
      }))
    : fallbackList;

  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [distance, setDistance] = useState(0);
  const partnerCount = partnersList.length;
  const shouldScroll = distance > 0;

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || !partnerCount) return;

    const measure = () => {
      const first = track.children[0];
      const last = track.children[partnerCount - 1];
      if (!first || !last) return;

      // Measure exactly one original sequence, excluding the duplicate logos.
      const sequenceWidth =
        last.getBoundingClientRect().right - first.getBoundingClientRect().left;

      const nextDistance = sequenceWidth > viewport.clientWidth + 1
        ? Number(sequenceWidth.toFixed(3))
        : 0;

      setDistance(nextDistance);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track.children[0]);

    return () => observer.disconnect();
  }, [partnerCount]);

  return (
    <section className="pt-6 pb-16 md:pt-8 md:pb-20 bg-white text-gray-900 font-helvetica overflow-hidden">
      <style>{`
        @keyframes subhaaHappyCustomersScroll {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(var(--happy-customers-distance), 0, 0); }
        }

        .subhaa-happy-customers-moving {
          animation: subhaaHappyCustomersScroll var(--happy-customers-duration) linear infinite;
          will-change: transform;
        }

        @media (hover: hover) and (pointer: fine) {
          .subhaa-happy-customers-viewport:hover .subhaa-happy-customers-moving {
            animation-play-state: paused;
          }
        }

        .subhaa-happy-customers-viewport:focus-visible .subhaa-happy-customers-moving {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .subhaa-happy-customers-moving {
            animation: none;
            transform: none;
            will-change: auto;
          }
          .subhaa-happy-customers-viewport {
            overflow-x: auto;
          }
          .subhaa-happy-customers-copy {
            display: none;
          }
        }
      `}</style>
      <div className="container mx-auto px-6 md:px-12 lg:px-20 max-w-7xl">
        
        {/* Centered Title with split horizontal line */}
        <div className="relative flex items-center justify-center mb-16 select-none">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-200/80"></div>
          </div>
          <div className="relative bg-white px-8 md:px-12">
            <h2 className="text-sm md:text-[15px] font-bold tracking-[0.25em] text-gray-900 font-helvetica flex items-center gap-1.5 uppercase leading-none">
              {renderTitle(data?.title || 'OUR [HAPPY CUSTOMERS]', 'text-[#ffc300]')}
            </h2>
          </div>
        </div>

        {/* Continuous customer logo carousel */}
        <div
          ref={viewportRef}
          role="region"
          aria-label="Happy customers carousel"
          tabIndex={shouldScroll ? 0 : undefined}
          className="subhaa-happy-customers-viewport overflow-hidden focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#ffc300]"
        >
          <div
            ref={trackRef}
            className={`flex w-full ${shouldScroll
              ? 'subhaa-happy-customers-moving justify-start'
              : '[justify-content:safe_center]'}`}
            style={shouldScroll ? {
              '--happy-customers-distance': `-${distance}px`,
              '--happy-customers-duration': `${distance / SCROLL_SPEED}s`,
            } : undefined}
          >
            {(shouldScroll ? [...partnersList, ...partnersList] : partnersList).map((partner, index) => {
              const isCopy = index >= partnerCount;

              return (
                <div
                  key={index}
                  aria-hidden={isCopy ? true : undefined}
                  className={`flex h-24 shrink-0 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6 items-center justify-center px-4 sm:px-5 opacity-85 hover:opacity-100 transition-opacity duration-300 ${isCopy ? 'subhaa-happy-customers-copy' : ''}`}
                >
                  <img
                    src={partner.logo}
                    alt={isCopy ? '' : `${partner.name} Logo`}
                    className={`${partner.heightClass} w-auto max-w-full object-contain transition-transform duration-300 hover:scale-105`}
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export default HappyCustomers;
