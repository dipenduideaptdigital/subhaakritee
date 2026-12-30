import React, { useState } from 'react';
import { FileText, Edit2, ChevronUp, ChevronDown } from 'lucide-react';
import ImageField from './ImageField';
import TipTapEditor from './TipTapEditor';
import { MAX_PROJECT_COUNT, PROJECT_SORT_OPTIONS, normalizeHomepageProjectSettings } from '../../config/homepageProjects';

const CollapsibleTiptap = ({ label, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getPreviewText = (html) => {
    if (!html) return 'No content added...';
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.textContent || temp.innerText || '';
    return text.length > 60 ? text.substring(0, 60) + '...' : text || 'No content added...';
  };

  return (
    <div className="w-full">
      {label && <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">{label}</label>}
      <div className="border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 shadow-sm transition-all duration-300">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-3 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors outline-none focus:ring-2 focus:ring-purple-500/20"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <Edit2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 transition-colors" />
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate transition-colors">
              {isOpen ? 'Close Rich Text Editor' : getPreviewText(value)}
            </span>
          </div>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 transition-colors" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0 transition-colors" />
          )}
        </button>
        
        {isOpen && (
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 transition-colors">
            <TipTapEditor value={value || ''} onChange={onChange} />
          </div>
        )}
      </div>
    </div>
  );
};

const OurProjectsCustomization = ({
  ourProjectsData,
  onChange,
}) => {
  const { projectCount, projectSort } = normalizeHomepageProjectSettings(ourProjectsData);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden transition-colors duration-300">
      <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3 bg-zinc-50/50 dark:bg-zinc-800/50 transition-colors">
        <FileText className="w-6 h-6 text-purple-600 dark:text-purple-500 transition-colors" />
        <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-100 transition-colors">Our Projects Section</h2>
      </div>

      <div className="p-8 space-y-10">
        {/* Header Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Badge Text</label>
            <input 
              type="text" 
              name="badgeText"
              value={ourProjectsData.badgeText || ''}
              onChange={onChange}
              className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 transition-colors">Section Title <span className="text-xs text-zinc-400 font-normal">(Use `[text]` to highlight)</span></label>
            <input 
              type="text" 
              name="title"
              value={ourProjectsData.title || ''}
              onChange={onChange}
              className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300"
            />
          </div>
          <div className="md:col-span-2">
            <CollapsibleTiptap 
              label="Description"
              value={ourProjectsData.description || ''}
              onChange={(htmlValue) => onChange({ target: { name: 'description', value: htmlValue } })}
            />
          </div>
        </div>

        {/* Media Graphic Asset */}
        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 transition-colors">
          <h3 className="text-sm font-bold tracking-widest text-zinc-400 dark:text-zinc-500 uppercase mb-4 transition-colors">Bottom Illustration Graphic</h3>
          <div className="bg-zinc-50 dark:bg-zinc-800/30 border border-zinc-200 dark:border-zinc-700/50 rounded-2xl p-6 transition-colors duration-300">
            <div className="mb-4">
              <h4 className="font-semibold text-zinc-800 dark:text-zinc-100 mb-1 transition-colors">Interior Foreground Image</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 transition-colors">Wide silhouette/illustrative image placed above background typography</p>
            </div>
            
            <ImageField 
              value={ourProjectsData.bottomImage || ''} 
              onChange={(url) => onChange({ target: { name: 'bottomImage', value: url } })} 
            />

          </div>
        </div>

        {/* Project Display Settings */}
        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 transition-colors">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Project Display Settings
            </h3>
            <span className="inline-flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium border border-zinc-200 dark:border-zinc-700 rounded-md text-zinc-600 dark:text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
              Published projects
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="homepage-project-count" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Number of projects to display
              </label>
              <select
                id="homepage-project-count"
                name="projectCount"
                value={projectCount}
                onChange={(e) => onChange({ target: { name: 'projectCount', value: Number(e.target.value) } })}
                className="w-full px-4 py-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-colors"
              >
                {Array.from({ length: MAX_PROJECT_COUNT }, (_, index) => index + 1).map((count) => (
                  <option key={count} value={count}>{count} {count === 1 ? 'Project' : 'Projects'}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="homepage-project-sort" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Sort order
              </label>
              <select
                id="homepage-project-sort"
                name="projectSort"
                value={projectSort}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-colors"
              >
                {PROJECT_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            Featured images, titles, categories and descriptions are loaded automatically from the Projects module. Edit the original project to update its homepage card.
          </p>
        </div>

      </div>
    </div>
  );
};

export default OurProjectsCustomization;