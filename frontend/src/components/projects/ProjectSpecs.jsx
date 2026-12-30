import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/assetResolver';

const ProjectSpecs = ({ project }) => {
  if (!project) return null;

  // Dynamic values from backend
  const projectType = project.category || 'Not Specified';
  const clientName = project.client || 'Not Specified';
  const locationName = project.location || 'Not Specified';
  const areaSize = project.area || 'Not Specified';
  const imageUrl = resolveAssetUrl(project.innerImage?.url || project.featuredImage?.url, '/default-project.png');

  return (
    <div className="container mx-auto px-4 sm:px-6 md:px-12 lg:px-35 max-w-[1400px] pt-6 pb-8 lg:py-20 font-sans bg-white">
      {/* Mobile Back Navigation */}
      <Link
        to="/projects"
        className="lg:hidden inline-flex min-h-11 items-center gap-3 mb-4 group"
      >
        <span className="w-9 h-9 shrink-0 rounded-full bg-[#ffc300] text-zinc-950 flex items-center justify-center transition-transform group-active:scale-95">
          <ArrowLeft className="w-4 h-4" />
        </span>

        <span className="text-[13px] font-medium text-zinc-700">
          Projects
        </span>
      </Link>

      {/* Desktop Breadcrumbs */}
      <div className="hidden lg:flex flex-wrap items-center gap-2 text-[10px] md:text-xs font-semibold tracking-wider text-zinc-400 uppercase mb-4 font-['Outfit'] select-none">
        <Link to="/" className="hover:text-[#ffc300] transition-colors">Home</Link>
        <span className="text-zinc-300 font-normal">&gt;</span>
        <Link to="/projects" className="hover:text-[#ffc300] transition-colors">Projects</Link>
        <span className="text-zinc-300 font-normal">&gt;</span>
        <span className="text-zinc-500 font-medium min-w-0 break-words">{project.title}</span>
      </div>

      {/* Styled Project Title */}
      <h1 
        className="text-zinc-950 mb-6 lg:mb-10 text-[30px] sm:text-[38px] lg:text-[50px] break-words font-['Outfit'] tracking-normal align-middle capitalize text-left"
        style={{
          fontWeight: 600,
          fontStyle: 'normal',
          lineHeight: '100%',
          letterSpacing: '0%',
          verticalAlign: 'middle'
        }}
      >
        {project.title}
      </h1>

      {/* Specs Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 lg:gap-12 text-left mb-0 lg:mb-8 rounded-2xl border border-zinc-200 overflow-hidden lg:rounded-none lg:border-0">
        <div className="min-w-0 break-words p-4 lg:p-0 border-b border-zinc-200 odd:border-r last:border-b-0 [&:nth-last-child(2)]:border-b-0 lg:border-0 lg:odd:border-r-0">
          <span className="text-zinc-400 text-sm md:text-base block mb-1">Project Type:</span>
          <span className="text-zinc-900 font-bold text-base md:text-lg">{projectType}</span>
        </div>
        <div className="min-w-0 break-words p-4 lg:p-0 border-b border-zinc-200 odd:border-r last:border-b-0 [&:nth-last-child(2)]:border-b-0 lg:border-0 lg:odd:border-r-0">
          <span className="text-zinc-400 text-sm md:text-base block mb-1">Client:</span>
          <span className="text-zinc-900 font-bold text-base md:text-lg">{clientName}</span>
        </div>
        <div className="min-w-0 break-words p-4 lg:p-0 border-b border-zinc-200 odd:border-r last:border-b-0 [&:nth-last-child(2)]:border-b-0 lg:border-0 lg:odd:border-r-0">
          <span className="text-zinc-400 text-sm md:text-base block mb-1">Location:</span>
          <span className="text-zinc-900 font-bold text-base md:text-lg">{locationName}</span>
        </div>
        <div className="min-w-0 break-words p-4 lg:p-0 border-b border-zinc-200 odd:border-r last:border-b-0 [&:nth-last-child(2)]:border-b-0 lg:border-0 lg:odd:border-r-0">
          <span className="text-zinc-400 text-sm md:text-base block mb-1">Area:</span>
          <span className="text-zinc-900 font-bold text-base md:text-lg">{areaSize}</span>
        </div>
      </div>

      {/* Divider */}
      <hr className="hidden lg:block border-zinc-200 mb-1 " />

      {/* Showcase Image */}
      <div className={`${project.innerImage?.url ? "block" : "hidden lg:block"} w-full rounded-[2rem] overflow-hidden mt-6 lg:mt-10 mb-2 h-[280px] md:h-[480px] lg:h-[570px]`}>
        <img 
          src={imageUrl} 
          alt={project.title} 
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default ProjectSpecs;