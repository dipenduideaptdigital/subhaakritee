import React from 'react';

const ProjectsFilter = ({ categories, selectedCategory, setSelectedCategory }) => (
  <div className="w-full flex justify-center mb-6 lg:mb-16 min-w-0">
    <div className="w-full lg:max-w-[900px] lg:border-y lg:border-[#ffc300]/40">
      <div className="flex items-center justify-start lg:justify-center overflow-x-auto gap-2 lg:gap-0 py-1 lg:py-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((cat, index) => {
          const isActive = selectedCategory.toUpperCase() === cat.toUpperCase();
          return (
            <React.Fragment key={cat}>
              {index !== 0 && <span aria-hidden="true" className="hidden lg:block w-px h-5 bg-[#ffc300]/50 shrink-0" />}
              <button type="button" aria-pressed={isActive} onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap min-h-11 px-4 py-2.5 rounded-full border text-[13px] font-medium lg:rounded-none lg:border-0 lg:px-5 xl:px-9 lg:py-6 lg:text-[16px] lg:uppercase lg:tracking-[0.08em] font-['Outfit',sans-serif] cursor-pointer transition-colors ${isActive ? 'bg-[#ffc300] border-[#ffc300] text-black lg:bg-transparent lg:text-[#d4a000] lg:font-semibold' : 'bg-white border-zinc-200 text-zinc-700 lg:border-transparent lg:text-black lg:font-normal hover:text-[#a67c00]'}`}>
                {cat}
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  </div>
);
export default ProjectsFilter;
