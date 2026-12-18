import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const MobileAboutGallery = ({
  backgroundImage,
  badgeText,
  title,
  description,
  items = []
}) => {
  const sliderRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = items.length;

  const scrollToSlide = (index) => {
    const slider = sliderRef.current;

    if (!slider || !total) return;

    const nextIndex = Math.max(
      0,
      Math.min(index, total - 1)
    );

    const card = slider.children[nextIndex];

    if (card) {
      slider.scrollTo({
        left: card.offsetLeft,
        behavior: 'smooth'
      });
    }
  };

  const handleScroll = () => {
    const slider = sliderRef.current;

    if (!slider || !total) return;

    let closestIndex = 0;
    let closestDistance = Infinity;

    for (let i = 0; i < total; i++) {
      const card = slider.children[i];

      if (!card) continue;

      const distance = Math.abs(
        card.offsetLeft - slider.scrollLeft
      );

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = i;
      }
    }

    setActiveIndex(closestIndex);
  };

  const formatNumber = (number) =>
    String(number).padStart(2, '0');

  return (
    <section className="lg:hidden relative w-full min-w-0 overflow-hidden bg-[#211c17] font-['Outfit',sans-serif]">

      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={backgroundImage}
          alt=""
          className="w-full h-full object-cover object-center"
          loading="lazy"
        />

        {/* Mobile Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/75 to-[#211c17]" />
      </div>

      <div className="relative z-10 w-full max-w-xl mx-auto px-6 sm:px-10 pt-14 sm:pt-16 pb-12">

        {/* Editorial Content */}
        <div className="text-left">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 border border-white/30 rounded-full px-4 py-2 bg-white/10 backdrop-blur-sm">

            <span className="w-2 h-2 rounded-full bg-[#ffc300]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
              {badgeText || 'Our Gallery'}
            </span>

          </div>

          {/* Accent Line */}
          <div className="w-10 h-[3px] bg-[#ffc300] mt-7 mb-5 rounded-full" />

          {/* Heading */}
          <h2 className="text-[34px] sm:text-[44px] font-bold text-white leading-[1.12] tracking-tight break-words">
            {title}
          </h2>

          {/* Description */}
          <div className="mt-5 text-[14px] sm:text-[15px] leading-[1.8] text-white/85 font-normal break-words [&_p]:my-2 [&_a]:break-all">
            {description}
          </div>

        </div>

        {/* Mobile Gallery */}
        {total > 0 && (
          <div className="mt-10">

            {/* Gallery Label & Counter */}
            <div className="flex items-center justify-between gap-3 mb-5">

              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#ffc300]">
                Explore Our Spaces
              </span>

              <div className="flex items-center gap-2 text-sm tabular-nums">

                <span className="text-white font-semibold">
                  {formatNumber(activeIndex + 1)}
                </span>

                <span className="text-white/40">/</span>

                <span className="text-white/50">
                  {formatNumber(total)}
                </span>

              </div>

            </div>

            {/* Native Swipe Slider */}
            <div
              ref={sliderRef}
              onScroll={handleScroll}
              className="relative flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain touch-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >

              {items.map((item, index) => (
                <div
                  key={index}
                  className={`shrink-0 snap-start ${
                    total === 1
                      ? 'w-full'
                      : 'w-[82%]'
                  }`}
                >

                  <div className="relative aspect-[4/5] w-full rounded-[24px] overflow-hidden border border-white/15 bg-white/5 shadow-xl">

                    <img
                      src={item.image}
                      alt={item.altText?.trim() || item.title || `Gallery ${index + 1}`}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover"
                    />

                    {/* Image Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                    {/* Image Number */}
                    <span className="absolute top-4 left-4 text-[11px] font-medium text-white rounded-full border border-white/30 bg-black/25 backdrop-blur-md px-3 py-1.5">
                      {formatNumber(index + 1)}
                    </span>

                    {/* Image Title */}
                    {item.title && (
                      <div className="absolute bottom-0 left-0 right-0 p-5">

                        <h3 className="text-white text-lg sm:text-xl font-semibold leading-snug break-words">
                          {item.title}
                        </h3>

                      </div>
                    )}

                  </div>

                </div>
              ))}

              {/* Space for last slide alignment */}
              {total > 1 && (
                <div
                  aria-hidden="true"
                  className="shrink-0 w-[calc(18%-12px)]"
                />
              )}

            </div>

            {/* Navigation */}
            {total > 1 && (
              <>
                <div className="flex items-center justify-between gap-3 mt-6">

                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium">
                      Discover the details
                    </p>

                    <p className="text-white/50 text-xs mt-1">
                      Swipe to explore
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">

                    <button
                      type="button"
                      aria-label="Previous gallery image"
                      onClick={() =>
                        scrollToSlide(activeIndex - 1)
                      }
                      disabled={activeIndex === 0}
                      className="w-11 h-11 rounded-full border border-white/30 text-white flex items-center justify-center transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowLeft size={19} />
                    </button>

                    <button
                      type="button"
                      aria-label="Next gallery image"
                      onClick={() =>
                        scrollToSlide(activeIndex + 1)
                      }
                      disabled={activeIndex === total - 1}
                      className="w-11 h-11 rounded-full bg-[#ffc300] text-black flex items-center justify-center transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowRight size={19} />
                    </button>

                  </div>

                </div>

                {/* Progress Indicators */}
                <div className="flex items-center gap-2 mt-5">

                  {items.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => scrollToSlide(index)}
                      aria-label={`Go to image ${index + 1}`}
                      aria-current={activeIndex === index}
                      className="flex-1 min-w-0 py-2"
                    >
                      <span
                        className={`block h-[3px] rounded-full transition-colors duration-300 ${
                          activeIndex === index
                            ? 'bg-[#ffc300]'
                            : 'bg-white/20'
                        }`}
                      />
                    </button>
                  ))}

                </div>
              </>
            )}

          </div>
        )}

      </div>

    </section>
  );
};

export default MobileAboutGallery;
