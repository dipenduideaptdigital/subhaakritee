import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { projectsApi } from '../../../api/projects';
import ImageField from '../../../components/admin/ImageField';
import ProjectGalleryField from '../../../components/admin/ProjectGalleryField';
import TipTapEditor from '../../../components/admin/TipTapEditor'; 
import { Save, ArrowLeft, Plus, Trash2, Edit2, ChevronDown, ChevronUp } from 'lucide-react';
import Can from '../../../components/shared/Can';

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
    <div className="mb-4">
      {label && <label className="block text-sm font-medium mb-2 text-zinc-900 dark:text-zinc-200">{label}</label>}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 shadow-sm transition-all duration-200">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-3 flex items-center justify-between bg-zinc-50 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors outline-none cursor-pointer"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <Edit2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate">
              {isOpen ? 'Close Editor' : getPreviewText(value)}
            </span>
          </div>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
          )}
        </button>
        
        {isOpen && (
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <TipTapEditor value={value || ''} onChange={onChange} />
          </div>
        )}
      </div>
    </div>
  );
};

const SectionVisibilityToggle = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-zinc-600 dark:text-zinc-400">
    <span>{checked ? 'Visible on website' : 'Hidden on website'}</span>
    <input
      type="checkbox"
      role="switch"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-label={label}
      className="peer sr-only"
    />
    <span
      aria-hidden="true"
      className="relative shrink-0 w-10 h-6 rounded-full bg-zinc-300 dark:bg-zinc-700 peer-checked:bg-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-offset-zinc-900 transition-colors after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-4"
    />
  </label>
);

const emptyProject = {
  title: '', category: 'Residential', year: '', location: '', client: '', area: '',
  description: '', details: '', status: 'PUBLISHED', featuredImageId: '',
  coverImageId: '', innerImageId: '', galleryImages: [],
  showBulletPoints: true,
  showSpaces: true,
  bulletPoints: [''],
  spaces: [{ size: '', label: '' }],
};

const ProjectEditor = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();
  const [formData, setFormData] = useState(emptyProject);
  const [slugInput, setSlugInput] = useState(null);
  const [slugError, setSlugError] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const displayedSlug = slugInput ?? formData.slug ?? '';
  const customSlug = displayedSlug.trim().toLowerCase();
  const slugChanged = displayedSlug !== (formData.slug ?? '');

  useEffect(() => {
    let active = true;
    setSlugInput(null);
    setSlugError('');
    setLoadError(null);
    if (id) {
      projectsApi.getProjectById(id).then(res => {
        if (!active) return;
        const data = res.data;
        
        if (!data.bulletPoints || data.bulletPoints.length === 0) data.bulletPoints = [''];
        if (!data.spaces || data.spaces.length === 0) data.spaces = [{ size: '', label: '' }];
        
        data.featuredImageId = data.featuredImage?.url || data.featuredImageId || '';
        data.coverImageId = data.coverImage?.url || '';
        data.innerImageId = data.innerImage?.url || '';
        data.galleryImages = (data.galleryImages || [])
          .map((item) => item.media)
          .filter((media) => media && media.id && media.url && !media.deletedAt)
          .map(({ id, url }) => ({ id, url }));
        
        setFormData({
          ...data,
          showBulletPoints: data.showBulletPoints !== false,
          showSpaces: data.showSpaces !== false,
        });
      }).catch((error) => {
        if (active) setLoadError({ id, message: error.response?.data?.message || 'Could not load this project.' });
      });
    } else {
      setFormData(emptyProject);
    }
    return () => { active = false; };
  }, [id]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleBulletChange = (index, value) => {
    const newBullets = [...formData.bulletPoints];
    newBullets[index] = value;
    setFormData({ ...formData, bulletPoints: newBullets });
  };
  const addBullet = () => setFormData({ ...formData, bulletPoints: [...formData.bulletPoints, ''] });
  const removeBullet = (index) => setFormData({ ...formData, bulletPoints: formData.bulletPoints.filter((_, i) => i !== index) });

  const handleSpaceChange = (index, field, value) => {
    const newSpaces = [...formData.spaces];
    newSpaces[index] = { ...newSpaces[index], [field]: value };
    setFormData({ ...formData, spaces: newSpaces });
  };
  const addSpace = () => setFormData({ ...formData, spaces: [...formData.spaces, { size: '', label: '' }] });
  const removeSpace = (index) => setFormData({ ...formData, spaces: formData.spaces.filter((_, i) => i !== index) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (slugChanged && (isEditMode || customSlug) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(customSlug)) {
      setSlugError('Enter a slug using letters and numbers separated by single hyphens.');
      return;
    }
    setSlugError('');
    setSaving(true);
    try {
      const payload = { ...formData };
      if (slugChanged && customSlug) payload.slug = customSlug;
      else delete payload.slug;
      
      payload.bulletPoints = payload.bulletPoints.filter(b => b.trim() !== '');
      payload.spaces = payload.spaces.filter(s => s.size.trim() !== '' && s.label.trim() !== '');

      if (!payload.featuredImageId || payload.featuredImageId.trim() === '') {
        payload.featuredImageId = null; 
      }

      delete payload.id;
      delete payload.createdAt;
      delete payload.updatedAt;
      delete payload.featuredImage;
      delete payload.coverImage;
      delete payload.innerImage;
      payload.coverImageId = payload.coverImageId?.trim() || null;
      payload.innerImageId = payload.innerImageId?.trim() || null;
      payload.galleryImageIds = payload.galleryImages.map((image) => image.id);
      delete payload.galleryImages;
      delete payload.deletedAt;

      if (isEditMode) await projectsApi.updateProject(id, payload);
      else await projectsApi.createProject(payload);
      
      navigate('/admin/projects');
    } catch (err) {
      const message = err.response?.data?.message || 'Error saving project';
      if (err.response?.status === 409 && slugChanged && customSlug) setSlugError(message);
      else alert(message);
    } finally {
      setSaving(false);
    }
  };

  if (isEditMode && formData.id !== id) {
    return loadError?.id === id ? (
      <div className="space-y-3 p-6">
        <p role="alert">{loadError.message}</p>
        <Link to="/admin/projects" className="text-blue-600 dark:text-blue-400">Back to Projects</Link>
      </div>
    ) : <p role="status" className="p-6">Loading project...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-colors duration-300">
        <div className="flex items-center gap-4">
          <Link to="/admin/projects" className="p-2 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5"/>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{isEditMode ? 'Edit Project' : 'Add New Project'}</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
              {isEditMode ? `Editing: ${formData.title}` : 'Draft a new project for your portfolio.'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Status Dropdown inside Header */}
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="h-[42px] px-4 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-zinc-100/10 cursor-pointer transition-colors"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            {isEditMode && <option value="ARCHIVED">Archived</option>}
          </select>

          <Can permission={isEditMode ? 'project.edit' : 'project.create'}>
            <button type="submit" disabled={saving} className="h-[42px] px-6 bg-blue-600 text-white rounded-xl flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 cursor-pointer text-sm font-medium">
              {saving ? <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div> : <Save className="w-4 h-4" />} 
              Save
            </button>
          </Can>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Basic Details */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 space-y-5 transition-colors">
            <h2 className="font-bold text-lg border-b border-zinc-100 dark:border-zinc-800 pb-3">Basic Details</h2>
            
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Title *</label>
              <input required name="title" value={formData.title} onChange={handleChange} className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 dark:focus:border-indigo-500 transition-colors" />
            </div>

            <div>
              <label htmlFor="project-slug" className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">URL slug{isEditMode ? '' : ' (optional)'}</label>
              <input
                id="project-slug"
                name="slug"
                value={displayedSlug}
                onChange={(e) => { setSlugInput(e.target.value); setSlugError(''); }}
                required={isEditMode}
                maxLength={150}
                autoCapitalize="off"
                spellCheck={false}
                placeholder="hotel-hyatt-regency"
                aria-invalid={Boolean(slugError)}
                aria-describedby={slugError ? 'project-slug-help project-slug-error' : 'project-slug-help'}
                className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors"
              />
              <div id="project-slug-help" className="mt-2 space-y-1 text-sm text-zinc-500 dark:text-zinc-400">
                {displayedSlug && <p className="break-all"><code>/projects/{slugChanged ? customSlug : displayedSlug}</code></p>}
                {!isEditMode && !displayedSlug && <p>Leave blank to generate the slug from the title.</p>}
                {isEditMode && slugChanged && <p>Changing the slug changes the public URL. The old URL will stop working.</p>}
              </div>
              {slugError && <p id="project-slug-error" role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{slugError}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Category</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors cursor-pointer">
                  <option>Residential</option><option>Commercial</option><option>Landscape</option><option>Interior</option>
                </select>
              </div>
              {/* Status field moved to Header */}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Year</label>
                <input name="year" value={formData.year} onChange={handleChange} className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Location</label>
                <input name="location" value={formData.location} onChange={handleChange} className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Client</label>
                <input name="client" value={formData.client} onChange={handleChange} className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Area (sq.ft)</label>
                <input name="area" value={formData.area} onChange={handleChange} className="w-full mt-1.5 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
              </div>
            </div>

            <div className="pt-2">
              <CollapsibleTiptap
                label="Short Description (List View)"
                value={formData.description}
                onChange={(val) => setFormData({ ...formData, description: val })}
              />
            </div>

            <div>
              <CollapsibleTiptap
                label="Full Details (Project Page)"
                value={formData.details}
                onChange={(val) => setFormData({ ...formData, details: val })}
              />
            </div>
          </div>

          {/* Highlights & Spaces */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 space-y-8 transition-colors">
            <div>
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-4">
                <h2 className="font-bold text-lg">Highlight Bullet Points</h2>
                <div className="flex flex-wrap items-center gap-4">
                  <SectionVisibilityToggle
                    checked={formData.showBulletPoints !== false}
                    onChange={(checked) => setFormData((prev) => ({ ...prev, showBulletPoints: checked }))}
                    label="Show highlight bullet points on website"
                  />
                  <button type="button" onClick={addBullet} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer">
                    <Plus className="w-4 h-4"/> Add Point
                  </button>
                </div>
              </div>
              {formData.bulletPoints.map((bullet, index) => (
                <div key={index} className="flex items-center gap-3 mb-3">
                  <input value={bullet} onChange={(e) => handleBulletChange(index, e.target.value)} placeholder="e.g., Experienced engineers..." className="w-full p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
                  <button type="button" onClick={() => removeBullet(index)} className="p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              ))}
            </div>

            <div>
              <div className="flex flex-wrap justify-between items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-4">
                <h2 className="font-bold text-lg">Spaces Breakdown</h2>
                <div className="flex flex-wrap items-center gap-4">
                  <SectionVisibilityToggle
                    checked={formData.showSpaces !== false}
                    onChange={(checked) => setFormData((prev) => ({ ...prev, showSpaces: checked }))}
                    label="Show spaces breakdown on website"
                  />
                  <button type="button" onClick={addSpace} className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer">
                    <Plus className="w-4 h-4"/> Add Space
                  </button>
                </div>
              </div>
              {formData.spaces.map((space, index) => (
                <div key={index} className="flex items-center gap-3 mb-3">
                  <input value={space.size} onChange={(e) => handleSpaceChange(index, 'size', e.target.value)} placeholder="e.g., (30M2)" className="w-1/3 p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
                  <input value={space.label} onChange={(e) => handleSpaceChange(index, 'label', e.target.value)} placeholder="e.g., Bedroom" className="w-full p-2.5 border border-zinc-200 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-colors" />
                  <button type="button" onClick={() => removeSpace(index)} className="p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4"/>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Image */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-colors">
            <h2 className="font-bold text-lg border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-3">Featured Image</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Used in project cards and listings.</p>
            <ImageField value={formData.featuredImageId} onChange={(val) => setFormData(prev => ({ ...prev, featuredImageId: val }))} />
          </div>

          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-colors">
            <h2 className="font-bold text-lg border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-3">Banner / Cover Image</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Top banner of this project. Falls back to the featured image if empty.</p>
            <ImageField value={formData.coverImageId} onChange={(val) => setFormData(prev => ({ ...prev, coverImageId: val }))} />
          </div>

          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-colors">
            <h2 className="font-bold text-lg border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-3">Inner Image</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Large image below the project details (type, client, location and area).</p>
            <ImageField value={formData.innerImageId} onChange={(val) => setFormData(prev => ({ ...prev, innerImageId: val }))} />
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">Uses the featured image if empty.</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 transition-colors">
            <h2 className="font-bold text-lg border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-3">Project Gallery</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Images for this project's carousel only. Arrange them in display order.</p>
            <ProjectGalleryField value={formData.galleryImages} onChange={(images) => setFormData(prev => ({ ...prev, galleryImages: images }))} />
          </div>
        </div>
      </div>
      
      {/* Bottom Save */}
      <div className="flex justify-start mt-8 pt-4">
        <Can permission={isEditMode ? 'project.edit' : 'project.create'}>
          <button 
            type="submit" 
            disabled={saving} 
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-70 text-sm font-semibold cursor-pointer"
          >
            <Save className="w-5 h-5" /> 
            {saving ? 'Saving...' : 'Save'}
          </button>
        </Can>
      </div>
    </form>
  );
};

export default ProjectEditor;
