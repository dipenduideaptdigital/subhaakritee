import React from 'react';
import DynamicFormRenderer from '../dynamic-forms/DynamicFormRenderer';
import workspaceImg from '../../assets/contact/workspace.png';

const ContactInfo = () => {
  return (
    <section className="pt-20 md:pt-28 pb-0 bg-white font-helvetica flex flex-col">
      <div className="container mx-auto px-6 md:px-8 max-w-7xl">
        
        {/* Header Section */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2.5fr] gap-8 lg:gap-12 items-start mb-16 lg:mb-24">
          <div className="fadeInLeft shrink-0">
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 lg:ml-20 rounded-full border border-gray-300">
              <span className="w-2 h-2 rounded-full bg-[#f97316]"></span>
              <span className="text-[10px] text-gray-600 uppercase tracking-widest font-medium">GET IN TOUCH</span>
            </div>
          </div>
          <div className="flex flex-col items-start text-left opal-move-up w-full lg:ml-20">
            <h2 className="text-4xl md:text-5xl lg:text-[54px] xl:text-[56px] font-bold text-gray-950 leading-[1.12] tracking-tight font-helvetica w-full">
              <span className="block md:inline whitespace-nowrap">Have a Project In <span className="text-[#3B82F6]">Mind? Let's</span></span>
              <br className="hidden md:block" />
              <span className="text-[#3B82F6]">Make</span> It Happen.
            </h2>
          </div>
        </div>

        {/* Support Section */}
          <div className="mb-8 lg:mb-12 fadeInLeft">
            <div className="flex flex-col items-start text-left">
              <h4 className="text-[15px] font-bold text-gray-900 mb-3 md:mb-4">
                Support
              </h4>

              <p className="text-gray-900 font-bold text-[15px] mb-1">
                +91 9831-637-409
              </p>

              <a
                href="mailto:Subhaakritee@Hotmail.Com"
                className="text-gray-600 text-[15px] hover:text-[#ffc300] transition-colors break-all"
              >
                Subhaakritee@Hotmail.Com
              </a>
            </div>
          </div>

        {/* Image and Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-stretch pb-20 md:pb-28">
          
          <div className="w-full h-[400px] lg:h-full min-h-[450px] lg:min-h-[500px] rounded-[2.5rem] overflow-hidden fadeInLeft">
            <img src={workspaceImg} alt="Our Workspace" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
          </div>

          <div className="bg-white fadeInRight flex flex-col justify-center h-full">
            <DynamicFormRenderer />
          </div>
        </div>
      </div>

      {/* Map iframe */}
      <div className="w-full h-[400px] md:h-[500px] lg:h-[600px] opal-move-up mt-12 md:mt-16">
        <iframe 
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d88070.35418649236!2d88.33325311817174!3d22.53243212919466!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a02759287aa9fe9%3A0xfd4c2872a038e564!2ssubhAAkritee%20Interior%20Architecture.!5e1!3m2!1sen!2sin!4v1783080473460!5m2!1sen!2sin" 
          title="Google Map Location"
          className="w-full h-full border-0" 
          allowFullScreen="" 
          loading="lazy" 
          referrerPolicy="strict-origin-when-cross-origin"
        ></iframe>
      </div>
      
    </section>
  );
};

export default ContactInfo;