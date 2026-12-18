import React, { useState } from 'react';
import { X } from 'lucide-react';
import { happySpacesDefaults, hasHappySpacesCardContent } from '../../config/homepageHappySpaces';
import img1 from '../../assets/homepage/view.jpg';
import img2 from '../../assets/homepage/about_img.png';
import img3 from '../../assets/homepage/gallery5.png';
import playButtonImg from '../../assets/logos/play_button.png';

const getAssetUrl = (path, fallback) => {
  if (!path) return fallback;
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const baseUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:5000';
  return `${baseUrl}${path}`;
};

const getEmbedUrl = (url) => {
  if (!url) return '';
  if (url.includes('youtube.com/embed/')) return url;
  
  let videoId = '';
  try {
    if (url.includes('youtu.be/')) {
      const parts = url.split('youtu.be/');
      if (parts[1]) {
        videoId = parts[1].split('?')[0].split('&')[0];
      }
    } else if (url.includes('youtube.com/watch')) {
      const urlParams = new URLSearchParams(url.split('?')[1]);
      videoId = urlParams.get('v');
    }
  } catch (e) {
    console.error('Error parsing YouTube URL:', e);
  }
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
};

const fallbackImages = [img1, img2, img3];

const HappySpaces = ({ data, sectionId = 'blog', homepage = false }) => {
  const [activeVideo, setActiveVideo] = useState(null);

  const heading = field => homepage
    ? data?.[field] ?? happySpacesDefaults[field]
    : data?.[field] || happySpacesDefaults[field];
  const badgeText = heading('badgeText');
  const titleLine1 = heading('titleLine1');
  const titleLine2 = heading('titleLine2');

  const cardItems = homepage && Array.isArray(data?.items)
    ? data.items.filter(hasHappySpacesCardContent)
    : happySpacesDefaults.items.map((fallback, index) => {
        const item = data?.items?.[index];
        return {
          title: item?.title || fallback.title,
          description: item?.description || fallback.description,
          image: item?.image || fallback.image,
          videoUrl: item?.videoUrl || fallback.videoUrl,
        };
      });

  if (cardItems.length === 0) return null;

  return (
    <section
      id={sectionId}
      className={`bg-white text-gray-900 font-helvetica overflow-hidden relative select-none ${homepage ? 'py-6 sm:py-8 lg:py-10' : 'py-20 md:py-24'}`}
    >
      <div className={`container mx-auto ${homepage ? 'max-w-[1400px] px-4 sm:px-6 lg:px-8 xl:px-12' : 'max-w-7xl px-6 md:px-12 lg:px-20'}`}>
        
        {/* Header containing Badge and Centered Title */}
        <div className={homepage
          ? 'mb-8 flex flex-col items-center gap-4 text-center sm:mb-10 lg:mb-12 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)_minmax(0,1fr)] xl:items-start xl:gap-5'
          : 'relative mb-16 md:mb-20 flex flex-col md:block'}>
          {/* Badge aligned to the left and centered vertically with the first line of the title */}
          {badgeText && (
            <div className={homepage
              ? 'w-fit max-w-full xl:col-start-1 xl:row-start-1 xl:mt-3 xl:text-left'
              : 'md:absolute left-0 top-0 md:top-[16px] lg:top-[20px] mb-6 md:mb-0 inline-block shrink-0'}>
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-gray-300 bg-white">
                <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-[#f97316]"></span>
                <span className="min-w-0 text-[10px] md:text-[11px] font-bold tracking-widest text-gray-700 uppercase [overflow-wrap:anywhere]">
                  {badgeText}
                </span>
              </div>
            </div>
          )}

          {/* Centered Heading */}
          <div className={`min-w-0 w-full text-center ${homepage ? 'xl:col-start-2 xl:row-start-1' : ''}`}>
            <h2 className={`font-bold text-gray-950 font-sans ${homepage ? 'text-balance text-[clamp(2rem,5vw,4.375rem)] leading-[1.1] [overflow-wrap:anywhere]' : 'text-4xl md:text-[70px] tracking-[0em] leading-tight md:leading-[74px]'}`}>
              {titleLine1}
              {titleLine1 && titleLine2 && <br />}
              <span className="text-[#ffc300]">{titleLine2}</span>
            </h2>
          </div>
        </div>

        {/* 3-Column Video Showcase Grid */}
        <div className={`grid grid-cols-1 ${homepage ? 'gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-10' : 'gap-8 md:grid-cols-3 lg:gap-10'}`}>
          {cardItems.map((item, index) => (
            <div 
              key={index}
              className={`group flex min-w-0 flex-col text-left [overflow-wrap:anywhere] ${item.videoUrl ? 'cursor-pointer' : ''}`}
              onClick={item.videoUrl ? () => setActiveVideo(item.videoUrl) : undefined}
            >
              {/* Image Container with Rounded Corners and Play Icon Overlay */}
              <div className={`relative aspect-[16/10] w-full rounded-[28px] md:rounded-[32px] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.04)] bg-gray-100 border border-gray-100 ${homepage ? 'mb-4' : 'mb-6'}`}>
                <img 
                  src={getAssetUrl(item.image, fallbackImages[index % fallbackImages.length])}
                  alt={item.title || ''}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  onError={(e) => {
                    e.currentTarget.src = fallbackImages[index % fallbackImages.length];
                  }}
                />
                
                {/* Play Button Overlay */}
                {item.videoUrl && (
                  <button
                    type="button"
                    aria-label={item.title ? `Play video: ${item.title}` : 'Play video'}
                    className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center"
                  >
                    <img
                      src={playButtonImg}
                      alt=""
                      className="w-16 h-16 md:w-20 md:h-20 object-contain transition-transform duration-300 group-hover:scale-110 drop-shadow-md"
                    />
                  </button>
                )}
              </div>

              {/* Text Info */}
              <div className="px-1">
                <h3 className="text-[19px] md:text-[20px] font-bold text-gray-950 mb-3.5 leading-snug group-hover:text-[#ffc300] transition-colors duration-300">
                  {item.title}
                </h3>
                <div 
                  className="text-gray-500 text-[13.5px] md:text-[14px] leading-relaxed font-normal prose prose-sm max-w-none prose-p:my-1 prose-a:text-[#ffc300] hover:prose-a:text-[#e6b000] [&_strong]:text-gray-900 [&_strong]:font-semibold"
                  dangerouslySetInnerHTML={{ __html: item.description || '' }}
                />
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Video Modal Player Overlay */}
      {activeVideo && (
        <div 
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setActiveVideo(null)}
        >
          <div 
            className="relative w-full max-w-[min(56rem,calc((100dvh_-_2rem)*16/9))] aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              type="button"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-colors border border-white/10"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Video IFrame */}
            <iframe 
              src={getEmbedUrl(activeVideo)} 
              title="Happy Spaces Tour" 
              className="w-full h-full"
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </section>
  );
};

export default HappySpaces;
