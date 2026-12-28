import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import LandingNavbar from './LandingNavbar';
import Footer from './Footer';
import GetInTouch from '../landing/GetInTouch';
import { preloadDefaultForm } from '../../api/dynamicForms';
import WhatsAppButton from '../shared/WhatsAppButton';

const LandingLayout = ({ resolveFooter = false }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const location = useLocation();
  const [pageFooter, setPageFooter] = useState(null);
  const footerScope = resolveFooter
    ? (pageFooter?.locationKey === location.key ? pageFooter.scope : null)
    : 'landing';

  useEffect(() => {
    preloadDefaultForm().catch(() => {
    });
  }, []);

  useEffect(() => {
    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => setIsModalOpen(false);

    window.addEventListener('open-consultation-modal', handleOpenModal);
    window.addEventListener('close-consultation-modal', handleCloseModal);

    return () => {
      window.removeEventListener('open-consultation-modal', handleOpenModal);
      window.removeEventListener('close-consultation-modal', handleCloseModal);
    };
  }, []);

  return (
    <div className="font-sans antialiased text-gray-900 bg-white min-h-screen flex flex-col relative overflow-x-hidden">
      <LandingNavbar />
      <main className="flex-grow">
        <Outlet context={setPageFooter} />
      </main>
      {footerScope && (
        <Footer
          key={resolveFooter ? location.key : 'normal'}
          data={resolveFooter && footerScope === 'landing' ? pageFooter?.data : undefined}
        />
      )}

      <WhatsAppButton />

      {/* Modal Consultation Form Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8 animate-fade-in">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
            onClick={() => setIsModalOpen(false)}
          ></div>

          {/* Modal Content Card */}
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-[880px] w-full h-[min(85dvh,560px)] overflow-y-auto z-10 transition-transform duration-300 transform scale-100 flex flex-col">
            <GetInTouch isModal={true} onClose={() => setIsModalOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingLayout;