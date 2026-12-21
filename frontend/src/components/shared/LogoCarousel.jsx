import React, { useEffect, useState } from 'react';

export default function LogoCarousel({ title, logos, headingTag: Heading = 'h2', className, compactBottom = false }) {
  const [logoIndex, setLogoIndex] = useState(0);
  const [showTransition, setShowTransition] = useState(true);
  const logoCount = logos.length;
  const shouldRotate = logoCount > 3;

  useEffect(() => {
    if (!shouldRotate) return;

    const interval = setInterval(() => {
      setLogoIndex(index => Math.min(index + 1, logoCount));
    }, 2000);
    return () => clearInterval(interval);
  }, [logoCount, shouldRotate]);

  useEffect(() => {
    if (showTransition) return;

    const frame = requestAnimationFrame(() => setShowTransition(true));
    return () => cancelAnimationFrame(frame);
  }, [showTransition]);

  if (!logoCount) return null;

  const resetTrack = (event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform' || logoIndex < logoCount) return;
    setShowTransition(false);
    setLogoIndex(0);
  };

  const track = shouldRotate ? [...logos, ...logos] : logos;

  return (
    <div className={className}>
      <div className="mb-6 flex items-center justify-center gap-3 sm:mb-10 sm:gap-6">
        <div aria-hidden="true" className="h-px min-w-4 max-w-[200px] flex-grow bg-gray-200 lg:max-w-[400px]" />
        <Heading className="min-w-0 text-center text-lg font-bold text-gray-900 [overflow-wrap:anywhere] sm:text-xl md:text-2xl">
          {title}
        </Heading>
        <div aria-hidden="true" className="h-px min-w-4 max-w-[200px] flex-grow bg-gray-200 lg:max-w-[400px]" />
      </div>
      <div className={`mx-2 overflow-hidden sm:mx-4 md:mx-8 ${compactBottom ? '' : 'pb-4'}`}>
        <div
          className="flex w-full [--logo-step:calc(100%/min(3,var(--logo-count)))] sm:[--logo-step:calc(100%/min(4,var(--logo-count)))] lg:[--logo-step:calc(100%/min(5,var(--logo-count)))]"
          style={{
            '--logo-count': logoCount,
            transform: shouldRotate ? `translateX(calc(-${Math.min(logoIndex, logoCount)} * var(--logo-step)))` : undefined,
            transition: showTransition ? 'transform 0.5s ease-in-out' : 'none',
          }}
          onTransitionEnd={resetTrack}
        >
          {track.map(({ src, alt, fallbackSrc }, index) => (
            <div key={index} aria-hidden={index >= logoCount || undefined} className="flex w-[var(--logo-step)] shrink-0 items-center justify-center px-2 md:px-4">
              <img
                src={src}
                alt={index < logoCount ? alt : ''}
                className="h-10 w-auto max-w-full object-contain md:h-14 lg:h-16"
                onError={fallbackSrc ? (event) => {
                  if (event.currentTarget.getAttribute('src') !== fallbackSrc) event.currentTarget.src = fallbackSrc;
                } : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
