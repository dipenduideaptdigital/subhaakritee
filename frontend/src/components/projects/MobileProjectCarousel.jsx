import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MobileProjectCarousel = ({ slides = [] }) => {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const total = slides.length;
  const index = Math.min(active, Math.max(total - 1, 0));
  const go = (next) => {
    const track = trackRef.current;
    const slide = track?.children[Math.max(0, Math.min(next, total - 1))];
    if (slide) track.scrollTo({ left: slide.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !total) return;
    let closest = 0;
    for (let i = 1; i < total; i++) {
      if (Math.abs(track.children[i].offsetLeft - track.scrollLeft) < Math.abs(track.children[closest].offsetLeft - track.scrollLeft)) closest = i;
    }
    setActive(closest);
  };
  if (!total) return null;
  return (
    <section aria-label="Project images" className="lg:hidden px-4 sm:px-6 pb-6 min-w-0">
      <div className="flex items-center justify-between mb-3 gap-3">
        <h2 className="font-['Outfit'] text-[26px] font-semibold text-zinc-950">Project Gallery</h2>
        {total > 1 && <span className="text-sm tabular-nums text-zinc-500">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>}
      </div>
      <div ref={trackRef} onScroll={onScroll} className="relative flex gap-3 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-x-contain">
        {slides.map((src, i) => <div key={`${src}-${i}`} className="w-full shrink-0 snap-start aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-100"><img src={src} alt={`Project Showcase Slide ${i + 1}`} loading="lazy" draggable={false} className="w-full h-full object-cover" /></div>)}
      </div>
      {total > 1 && <div className="flex items-center gap-3 mt-3">
        <button type="button" aria-label="Previous image" disabled={index === 0} onClick={() => go(index - 1)} className="w-11 h-11 shrink-0 rounded-full border border-zinc-300 flex items-center justify-center disabled:opacity-30"><ChevronLeft size={20} /></button>
        <div className="flex flex-1 min-w-0 gap-1.5">{slides.map((_, i) => <button key={i} type="button" aria-label={`Go to image ${i + 1}`} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)} className="flex-1 min-w-0 py-5"><span className={`block rounded-full h-1 ${i === index ? 'bg-[#ffc300]' : 'bg-zinc-200'}`} /></button>)}</div>
        <button type="button" aria-label="Next image" disabled={index === total - 1} onClick={() => go(index + 1)} className="w-11 h-11 shrink-0 rounded-full bg-[#ffc300] flex items-center justify-center disabled:opacity-30"><ChevronRight size={20} /></button>
      </div>}
    </section>
  );
};
export default MobileProjectCarousel;
