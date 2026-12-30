import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';
import { resolveAssetUrl } from '../../utils/assetResolver';

const MAX_GALLERY_IMAGES = 30;

const ProjectGalleryField = ({ value = [], onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const addImage = (url, id) => {
    if (!id || !url) return;
    if (value.some((image) => image.id === id)) {
      setMessage('This image is already in the gallery.');
      return;
    }
    if (value.length >= MAX_GALLERY_IMAGES) return;
    setMessage('');
    onChange([...value, { id, url }]);
  };

  const moveImage = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= value.length) return;
    const next = [...value];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onChange(next);
  };

  const actionClass = 'p-2 rounded-md text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors';

  return (
    <div className="space-y-3">
      {value.length === 0 && (
        <div className="border border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg p-4 text-sm text-zinc-500 dark:text-zinc-400">
          No gallery images selected. The carousel will be hidden.
        </div>
      )}
      {value.map((image, index) => (
        <div key={image.id} className="flex items-center gap-3 p-2 border border-zinc-200 dark:border-zinc-800 rounded-lg">
          <img src={resolveAssetUrl(image.url)} alt={`Gallery image ${index + 1}`} className="w-16 h-12 rounded-md object-cover shrink-0 bg-zinc-100 dark:bg-zinc-800" />
          <span className="min-w-0 flex-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">Image {index + 1}</span>
          <div className="flex shrink-0">
            <button type="button" className={actionClass} aria-label={`Move image ${index + 1} up`} disabled={index === 0} onClick={() => moveImage(index, -1)}><ArrowUp size={16}/></button>
            <button type="button" className={actionClass} aria-label={`Move image ${index + 1} down`} disabled={index === value.length - 1} onClick={() => moveImage(index, 1)}><ArrowDown size={16}/></button>
            <button type="button" className="p-2 rounded-md text-red-500 hover:bg-red-500/10 transition-colors" aria-label={`Remove image ${index + 1}`} onClick={() => { setMessage(''); onChange(value.filter((item) => item.id !== image.id)); }}><Trash2 size={16}/></button>
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between gap-2">
        <button type="button" disabled={value.length >= MAX_GALLERY_IMAGES} onClick={() => { setMessage(''); setIsOpen(true); }} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors">
          <Plus size={16}/> Add image
        </button>
        <span className="text-xs tabular-nums text-zinc-500">{value.length} / {MAX_GALLERY_IMAGES}</span>
      </div>
      {message && <p role="status" className="text-xs text-amber-600 dark:text-amber-400">{message}</p>}
      <MediaPickerModal isOpen={isOpen} onClose={() => setIsOpen(false)} onSelect={addImage} />
    </div>
  );
};

export default ProjectGalleryField;