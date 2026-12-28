import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import defaultGallery4 from '../../assets/homepage/gallery4.png';
import DynamicFormRenderer from '../dynamic-forms/DynamicFormRenderer';

const getAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const baseUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:5000';
  return `${baseUrl}${path}`;
};

const GetInTouch = ({ data, isModal = false, onClose }) => {
  const image = data?.image ? getAssetUrl(data.image) : defaultGallery4;

  const sectionRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeTimer = useRef(null);
  const titleId = useId();
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!isModal) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    sectionRef.current?.querySelector('button')?.focus();
    const handleKey = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
      }
      if (event.key === 'Tab') {
        const nodes = [...(sectionRef.current?.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]') || [])].filter(node => node.getClientRects().length > 0);
        if (!nodes.length) { event.preventDefault(); sectionRef.current?.focus(); return; }
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (event.shiftKey && (document.activeElement === first || !sectionRef.current?.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !sectionRef.current?.contains(document.activeElement))) {
          event.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
      clearTimeout(closeTimer.current);
    };
  }, [isModal]);

  const handleSuccess = ({ redirecting }) => {
    if (!isModal) return;
    clearTimeout(closeTimer.current);
    if (redirecting) onCloseRef.current?.();
    else closeTimer.current = setTimeout(() => onCloseRef.current?.(), 1800);
  };

  return (
    <section ref={sectionRef} tabIndex={isModal ? -1 : undefined}
      role={isModal ? 'dialog' : undefined} aria-modal={isModal || undefined}
      aria-labelledby={titleId} className={isModal ? 'bg-white p-0 relative flex-1 flex flex-col' : 'py-20 bg-[#eef6fc]'}>
      <div className={`${isModal ? 'w-full flex-1' : 'container mx-auto px-8 max-w-6xl'} flex flex-col md:flex-row bg-white rounded-2xl shadow-xl overflow-hidden relative`}>
        
        {/* Close Button for Modal */}
        {isModal && onClose && (
          <button 
            type="button"
            onClick={onClose}
            aria-label="Close contact form"
            className="absolute top-4 right-4 z-50 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors focus:outline-none cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Left Form */}
        <div className={`w-full md:w-1/2 ${isModal ? 'p-6 md:p-7' : 'p-10 md:p-14'}`}>
          <h2 id={titleId} className="text-3xl font-bold text-gray-900 mb-2">
            {data?.title || 'Get In Touch'}
          </h2>
          <p className={`text-gray-500 text-sm ${isModal ? 'mb-5' : 'mb-8'}`}>
            {data?.subtitle || 'Our friendly team would love to hear from you.'}
          </p>

          <DynamicFormRenderer formId={data?.formId || undefined} submitButtonText={data?.buttonText} onSuccess={handleSuccess} usePreloadedDefault={isModal} />
        </div>

        {/* Right Image */}
        <div className="w-full md:w-1/2 relative hidden md:block">
          <img
            src={image}
            alt="Contact"
            className={`w-full h-full object-cover ${isModal ? 'absolute inset-0 object-center' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className={`absolute text-white text-left ${isModal ? 'bottom-6 left-7 right-7' : 'bottom-10 left-10 right-10'}`}>
            <h3 className={`${isModal ? 'text-xl' : 'text-2xl'} font-bold mb-2`}>
              Let's build something great.
            </h3>
            <p className="text-gray-200 text-sm">Our experts are ready to turn your vision into reality.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GetInTouch;