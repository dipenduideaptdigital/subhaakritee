import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { resolveAssetUrl } from '../../utils/assetResolver';
import MobileProjectCarousel from './MobileProjectCarousel'; 

const ProjectCarousel = ({ project }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Gallery is part of this project's detail API response, in saved order.
  const slides = (Array.isArray(project?.galleryImages) ? project.galleryImages : [])
    .map((item) => item.media)
    .filter((media) => media?.url && !media.deletedAt)
    .map((media) => resolveAssetUrl(media.url));

  const totalSlides = slides.length;

  const handleNext = () => {
    if (totalSlides === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalSlides);
  };

  const handlePrev = () => {
    if (totalSlides === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalSlides) % totalSlides);
  };

  // Auto-play feature
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    let interval;
    const sync = () => {
      clearInterval(interval);
      if (desktop.matches && !isHovered && totalSlides > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) interval = setInterval(handleNext, 5000);
    };
    sync();
    desktop.addEventListener('change', sync);
    return () => { clearInterval(interval); desktop.removeEventListener('change', sync); };
  }, [isHovered, totalSlides]);

  if (totalSlides === 0) return null;

  return (
    <>
    <MobileProjectCarousel slides={slides} />
    <div 
      className="hidden lg:block relative w-full overflow-hidden bg-white py-12 md:py-5 "
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Carousel Container */}
      <div className="relative h-[250px] sm:h-[400px] md:h-[500px] lg:h-[600px] w-full flex items-center justify-center px-4">
        {slides.map((slide, index) => {
          let positionClass = "opacity-0 pointer-events-none scale-75 z-0";
          let action = null;

          const isCenter = index === currentIndex;
          const isLeft = totalSlides > 2 && index === (currentIndex - 1 + totalSlides) % totalSlides;
          const isRight = index === (currentIndex + 1) % totalSlides;

          if (isCenter) {
            positionClass = "opacity-100 scale-100 z-20 cursor-default translate-x-0";
          } else if (isLeft) {
            positionClass = "opacity-35 sm:opacity-45 blur-[0.5px] scale-90 -translate-x-[85vw] sm:-translate-x-[48vw] lg:-translate-x-[45vw] z-10 cursor-pointer hover:opacity-60";
            action = handlePrev;
          } else if (isRight) {
            positionClass = "opacity-35 sm:opacity-45 blur-[0.5px] scale-90 translate-x-[85vw] sm:translate-x-[48vw] lg:translate-x-[45vw] z-10 cursor-pointer hover:opacity-60";
            action = handleNext;
          }

          return (
            <div
              key={index}
              onClick={action}
              className={`absolute top-0 w-[80vw] sm:w-[48vw] lg:w-[45vw] h-full rounded-[20px] sm:rounded-[1rem] overflow-hidden transition-all duration-[750ms] ease-out ${positionClass}`}
            >
              {/* Fade overlay for side preview slides */}
              {!isCenter && (
                <div className="absolute inset-0 bg-white/5 backdrop-blur-[0.5px] z-10 transition-opacity duration-300"></div>
              )}
              {(isCenter || isLeft || isRight) && (
                <img
                  src={slide}
                  alt={`Project Gallery Image ${index + 1}`}
                  className="w-full h-full object-cover select-none"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              )}
            </div>
          );
        })}

        {/* Hover Navigation Arrows */}
        {totalSlides > 1 && <>
        <button
          onClick={handlePrev}
          className={`absolute left-4 sm:left-8 w-12 h-12 rounded-full bg-white/80 hover:bg-white text-zinc-900 flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer z-30 ${
            isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 pointer-events-none'
          }`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={handleNext}
          className={`absolute right-4 sm:right-8 w-12 h-12 rounded-full bg-white/80 hover:bg-white text-zinc-900 flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer z-30 ${
            isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none'
          }`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
        </>}
      </div>

      {/* Pagination Dot Indicators */}
      {totalSlides > 1 && <div className="flex justify-center items-center gap-3 mt-10">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
              index === currentIndex 
                ? 'w-8 bg-[#ffc300]' 
                : 'w-2.5 bg-zinc-300 hover:bg-zinc-400'
            }`}
          />
        ))}
      </div>}
    </div>
    </>
  );
};

export default ProjectCarousel;