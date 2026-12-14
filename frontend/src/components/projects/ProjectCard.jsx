import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/assetResolver';

const ProjectCard = ({ project }) => {
  const imageUrl = resolveAssetUrl(project.featuredImage?.url || project.featuredImageId, '/default-project.png');

  return (
    <Link to={`/projects/${project.slug}`} className="block min-w-0">
      <article className="lg:hidden rounded-2xl border border-zinc-200 bg-white overflow-hidden">
        <div className="relative aspect-[4/3] bg-zinc-100">
          <img src={imageUrl} alt={project.title} loading="lazy" className="w-full h-full object-cover" />
          {project.category && <span className="absolute top-3 left-3 max-w-[85%] break-words rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium text-zinc-900">{project.category}</span>}
        </div>
        <div className="p-4 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-[20px] font-semibold leading-tight text-zinc-950 font-['Outfit'] break-words">{project.title}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-zinc-600">
              {project.location && <span className="break-words min-w-0">{project.location}</span>}
              {project.location && project.year && <span aria-hidden="true">·</span>}
              {project.year && <span>{project.year}</span>}
            </div>
          </div>
          <span aria-hidden="true" className="w-11 h-11 shrink-0 rounded-full bg-[#ffc300] text-black flex items-center justify-center"><ArrowUpRight size={20} /></span>
        </div>
      </article>
      <div 
        className="hidden lg:block group relative w-full mx-auto overflow-hidden shadow-md cursor-pointer hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 bg-zinc-900 rotate-0 opacity-100 rounded-[49px]"
        style={{
          maxWidth: '497.13px',
          height: '560px'
        }}
      >
        {/* Background Image */}
        <img 
          src={imageUrl} 
          alt={project.title} 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          loading="lazy"
        />
        
        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-10"></div>
        
        {/* Info Section overlayed at bottom-left */}
        <div className="absolute bottom-12 left-12 right-12 text-left z-20 text-white select-none">
          
          {/* Title */}
          <h3 className="text-3xl lg:text-[32px] font-bold tracking-tight mb-3 font-['Outfit'] drop-shadow-sm leading-tight group-hover:text-zinc-200 transition-colors">
            {project.title}
          </h3>
          
          {/* Metadata Details */}
          <div className="flex flex-col space-y-1.5 text-base lg:text-lg text-white/80 font-normal tracking-wide">
            <span>{project.location}</span>
            <span>{project.year}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProjectCard;