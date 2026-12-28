import React from 'react';

const ProjectDesignDetails = ({ project }) => {
  if (!project) return null;

  const showBulletPoints = project.showBulletPoints !== false;
  const showSpaces = project.showSpaces !== false;

  const bulletPoints = project.bulletPoints?.length > 0 ? project.bulletPoints : [
    'Flexible with any structure of the building',
    'Commitment to customer service',
    'Experienced, time-served engineers',
    'We are confident about our projects.'
  ];

  const spaces = project.spaces?.length > 0 ? project.spaces : [
    { size: '(30M2)', label: 'Bedroom' },
    { size: '(22M2)', label: 'Bathroom' },
    { size: '(28M2)', label: 'Workspace' },
    { size: '(15M2)', label: 'Kitchen area' }
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 md:px-10 lg:px-15 max-w-[1400px] pb-10 font-sans bg-white">
      {/* Design in Details Section */}
      <div className="max-w-4xl mx-auto text-left mb-6 md:mb-8">
        <h2 
          className="font-['Outfit'] mb-4 lg:mb-6 text-[28px] md:text-[36px] lg:text-[43px] text-zinc-950 align-middle"
          style={{
            fontWeight: 600,
            fontStyle: 'normal',
            lineHeight: '100%',
            letterSpacing: '0%',
            verticalAlign: 'middle'
          }}
        >
          Design in Details
        </h2>
        
        <div 
          className="text-zinc-500 text-[15px] md:text-[16px] leading-[1.75] mb-6 lg:mb-10 prose prose-zinc max-w-none break-words [&_img]:max-w-full [&_table]:block [&_table]:overflow-x-auto lg:[&_table]:table"
          dangerouslySetInnerHTML={{ 
            __html: project.details || '<p>Details coming soon for this project.</p>' 
          }}
        />

        {showBulletPoints && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 lg:gap-y-6 mb-8 lg:mb-16">
            {bulletPoints.map((item, index) => (
              <div key={index} className="flex items-start gap-3 lg:gap-4 p-3 lg:p-0 bg-zinc-50 lg:bg-transparent rounded-xl">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffc300] shrink-0 mt-2"></span>
                <span 
                  className="text-zinc-900 font-['Outfit'] select-none text-left text-[15px] md:text-lg lg:text-[20px] break-words min-w-0 leading-relaxed"
                  style={{ fontWeight: 600, fontStyle: 'normal' }}
                >
                  {item}
                </span>
              </div>
            ))}
          </div>
        )}

        {showSpaces && (
          <div className="border border-zinc-200 rounded-2xl lg:rounded-[24px] overflow-hidden grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-zinc-200 bg-white">
            {spaces.map((space, idx) => (
              <div key={idx} className="p-4 lg:p-8 min-w-0 break-words text-center flex flex-col justify-center items-center">
                <span className="text-[22px] md:text-4xl font-extrabold text-zinc-900 mb-2 font-['Outfit']">
                  {space.size}
                </span>
                <span className="text-zinc-500 text-sm font-medium">
                  {space.label}
                </span>
              </div>
            ))}
          </div>
        )}


      </div>
    </div>
  );
};

export default ProjectDesignDetails;