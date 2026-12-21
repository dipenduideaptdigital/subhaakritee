import React, { useEffect, Suspense, lazy, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import useScrollAnimation from '../hooks/useScrollAnimation';
import apiClient from '../api/client';
import { hasHappySpacesCardContent, homepageHappySpacesEndpoint } from '../config/homepageHappySpaces';
import { homepageOurClientsEndpoint, ourClientsDefaults } from '../config/homepageOurClients';
import { resolveAssetUrl } from '../utils/assetResolver';
import Hero from '../components/home/Hero';
import Services from '../components/home/Services';

const AboutSection = lazy(() => import('../components/home/AboutSection'));
const OurServices = lazy(() => import('../components/home/OurServices'));
const OurProjects = lazy(() => import('../components/home/OurProjects'));
const HowWeWork = lazy(() => import('../components/home/HowWeWork'));
const Panoramas = lazy(() => import('../components/home/Panoramas'));
const LogoCarousel = lazy(() => import('../components/shared/LogoCarousel'));
const Team = lazy(() => import('../components/home/Team'));
const Testimonials = lazy(() => import('../components/home/Testimonials'));
const HappySpaces = lazy(() => import('../components/landing-design-2/HappySpaces'));
const VideoBanner = lazy(() => import('../components/home/VideoBanner'));
const BlogSection = lazy(() => import('../components/home/BlogSection'));
const Gallery = lazy(() => import('../components/home/Gallery'));
const CtaSection = lazy(() => import('../components/home/CtaSection'));

const SectionFallback = () => (
  <div className="w-full h-48 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
  </div>
);

const Home = () => {
  useScrollAnimation();
  const location = useLocation();
  const [happySpacesData, setHappySpacesData] = useState(null);
  const [ourClientsData, setOurClientsData] = useState(null);

  useEffect(() => {
    let active = true;
    apiClient.get(homepageHappySpacesEndpoint)
      .then(({ data }) => {
        if (active) setHappySpacesData(data?.data?.content ?? {});
      })
      .catch(() => {
        if (active) setHappySpacesData({});
      });
    apiClient.get(homepageOurClientsEndpoint)
      .then(({ data }) => {
        if (active) setOurClientsData(data?.data?.content ?? {});
      })
      .catch(error => {
        if (active) console.error('Failed to load homepage clients:', error);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (location.hash) {

      const id = location.hash.replace('#', '');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          const headerOffset = 0; 
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.scrollY - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 300);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  }, [location]);

  const showHappySpaces = Boolean(happySpacesData && happySpacesData.isVisible !== false &&
    (!Array.isArray(happySpacesData.items) || happySpacesData.items.some(hasHappySpacesCardContent)));
  const clients = Array.isArray(ourClientsData?.clients) ? ourClientsData.clients : [];
  const clientLogos = clients
    .filter(client => client?.logo)
    .map(client => ({
      src: resolveAssetUrl(client.logo),
      alt: client.name ? `${client.name} logo` : 'Client logo',
    }));
  const showOurClients = ourClientsData?.isVisible !== false && clientLogos.length > 0;

  return (
    <>
      <Hero />
      <Services />
      
      <Suspense fallback={<SectionFallback />}>
        <div id="about">
          <AboutSection />
        </div>
        
        <div id="services">
          <OurServices />
        </div>
        
        <div id="process">
          <HowWeWork />
        </div>
        
        <div id="projects">
          <OurProjects />
        </div>
        
        <Testimonials compactBottom={showHappySpaces} />
        {showHappySpaces && (
          <HappySpaces data={happySpacesData} sectionId="happy-spaces" homepage />
        )}
        <Panoramas />
        {showOurClients && (
          <section id="our-clients" className="bg-white pb-4 md:pb-24">
            <LogoCarousel
              className="container mx-auto max-w-[1400px] px-6 md:px-8"
              title={ourClientsData.title || ourClientsDefaults.title}
              logos={clientLogos}
            />
          </section>
        )}
        <Team compactTopOnMobile={showOurClients} />
        <VideoBanner />
        
        <div id="blog">
          <BlogSection />
        </div>
        
        <Gallery />
        <CtaSection />
      </Suspense>
    </>
  );
};

export default Home;
