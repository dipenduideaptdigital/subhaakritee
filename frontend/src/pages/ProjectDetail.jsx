import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SEOHead from '../components/shared/SEOHead';
import ProjectDetailHero from '../components/projects/ProjectDetailHero';
import ProjectSpecs from '../components/projects/ProjectSpecs';
import ProjectDesignDetails from '../components/projects/ProjectDesignDetails';
import ProjectCarousel from '../components/projects/ProjectCarousel';
import ProjectShowcase from '../components/projects/ProjectShowcase';
import CtaSectionTwo from '../components/landing-design-2/CtaSectionTwo';
import { projectsApi } from '../api/projects';
import apiClient from '../api/client';
import { ArrowLeft } from 'lucide-react';

const ProjectDetail = () => {
  const { slug } = useParams(); 
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadedSlug, setLoadedSlug] = useState(null);
  const [ctaData, setCtaData] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    let cancelled = false;
    setLoading(true);
    setProject(null);

    const fetchProject = async () => {
      try {
        const res = await projectsApi.getPublicProjectBySlug(slug);
        if (cancelled) return;
        setProject(res.data);
        document.title = `${res.data.title} | Subhaakritee`;
      } catch (err) {
        if (!cancelled) console.error(err);
      } finally {
        if (!cancelled) {
          setLoadedSlug(slug);
          setLoading(false);
        }
      }
    };
    
    const fetchCta = async () => {
      try {
        const res = await apiClient.get('/cms/section/homepage_cta');
        if (res.data?.success && res.data?.data?.content) {
          setCtaData(res.data.data.content);
        }
      } catch (err) {
        console.error("Failed to fetch CTA data", err);
      }
    };
    
    fetchProject();
    fetchCta();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading || loadedSlug !== slug) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!project) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
        <h2 className="text-2xl font-semibold text-zinc-800 mb-2">Project Not Found</h2>
        <Link to="/projects" className="inline-flex items-center gap-2 px-6 py-3 bg-[#ffc300] text-white rounded-full">
          <ArrowLeft className="w-4 h-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-8 lg:pb-24 font-['Inter']">
      <SEOHead 
        data={{
          title: `${project.title} - ${project.category} Design`,
          metaDescription: project.description
        }} 
      />
      <ProjectDetailHero project={project} />
      <ProjectSpecs project={project} />
      <ProjectDesignDetails project={project} />
      <ProjectCarousel key={project.id} project={project} />
      <ProjectShowcase currentProjectSlug={slug} />
      <div className="max-lg:[&_section]:py-10 max-lg:[&_h2]:mb-6 max-lg:[&_a]:max-w-full max-lg:[&_a>span:first-child]:min-w-0 max-lg:[&_a>span:first-child]:break-words">
        <CtaSectionTwo data={ctaData} />
      </div>
    </div>
  );
};

export default ProjectDetail;
