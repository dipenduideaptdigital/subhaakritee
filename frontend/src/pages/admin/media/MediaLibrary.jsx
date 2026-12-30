import React, { useState, useEffect, useCallback } from 'react';
import { mediaApi } from '../../../api/media';
import { resolveAssetUrl } from '../../../utils/assetResolver';
import { 
  Upload, Search, Copy, X, Image as ImageIcon,
  CheckCircle, Loader2, ArrowLeft, ArrowRight, ChevronDown
} from 'lucide-react';
import { Can } from '../../../components/shared/Can';

const MediaLibrary = () => {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [copied, setCopied] = useState(false);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);

  const fetchMedia = useCallback(async (searchQuery = '', currentPage = 1) => {
    try {
      setLoading(true);
      const res = await mediaApi.getAllMedia({ search: searchQuery, page: currentPage, limit: 30 });
      setMediaList(res.data || []);
      setMeta(res.meta);
    } catch (error) {
      console.error("Failed to fetch media:", error);
      setMediaList([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchMedia(searchTerm, 1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchMedia]);

  const storage = meta?.storage;
  const uploadBlocked = storage?.status !== 'available';
  const uploadDisabled = uploading || loading || uploadBlocked;

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0 || uploadDisabled) return;

    const formData = new FormData();
    if (files.length === 1) {
      formData.append('image', files[0]);
    } else {
      Array.from(files).forEach(file => formData.append('images', file));
    }

    try {
      setUploading(true);
      if (files.length === 1) {
        await mediaApi.uploadImage(formData);
      } else {
        const res = await mediaApi.uploadMultipleImages(formData);
        const uploaded = Array.isArray(res.data) ? res.data.length : 0;
        if (uploaded < files.length) {
          alert(`${uploaded} of ${files.length} images accepted. Some files were not uploaded. Check available storage or image limits.`);
        }
      }
      setPage(1);
      await fetchMedia(searchTerm, 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
      await fetchMedia(searchTerm, page);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this image from Cloudinary and the Media Library? Pages and projects using this image may stop displaying it. Continue?")) return;
    try {
      await mediaApi.deleteMedia(id);
      if (selectedMedia?.id === id) setSelectedMedia(null);
      await fetchMedia(searchTerm, page);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete media.");
    }
  };

  const copyToClipboard = (url) => {
    const fullUrl = resolveAssetUrl(url);
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const formatStorage = (bytes) => Number.isFinite(bytes)
    ? `${(bytes / 1_000_000_000).toFixed(2)} GB` : '—';
  const storagePercent = storage && Number.isFinite(storage.usedBytes)
    ? Math.min(100, Math.max(0, storage.usedBytes / storage.limitBytes * 100)) : 0;

  const getAspectRatio = (w, h) => {
    if (!w || !h) return '';
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const divisor = gcd(w, h);
    const rw = w / divisor;
    const rh = h / divisor;
    return rw > 50 || rh > 50 ? `(~${(w / h).toFixed(2)}:1)` : `(${rw}:${rh})`;
  };

  return (
    <div className="h-[calc(100vh-125px)] flex flex-col font-sans animate-in fade-in duration-500 text-zinc-900 dark:text-zinc-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-6 rounded-t-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 mb-4 shrink-0 transition-colors duration-300">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />
            Media Library
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1 flex items-center gap-2">
            Manage all your uploaded images and assets centrally.
            {/* Total Item Count Badge */}
            {meta && (
              <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-md font-bold text-xs border border-blue-100 dark:border-blue-500/20">
                {meta.total} Files
              </span>
            )}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search files..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 transition-colors"
            />
          </div>
          
          <Can permission="media.upload">
            <label className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-colors ${uploadDisabled ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500 cursor-pointer'}`}>
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? 'Uploading...' : storage?.status === 'full' ? 'Storage full' : 'Add New'}
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleUpload} disabled={uploadDisabled} />
            </label>
          </Can>
        </div>
      </div>

      {/* Cloudinary Storage Accordion */}
      <details className="group mb-4 shrink-0 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">

        {/* Accordion Header */}
        <summary className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">

          <div className="flex items-center gap-3">
            <ChevronDown className="w-4 h-4 text-zinc-400 -rotate-90 group-open:rotate-0 transition-transform duration-200" />

            <span className="text-sm font-semibold">
              Cloudinary storage
            </span>

            {storage?.status === 'full' && (
              <span className="text-xs font-medium text-red-600 dark:text-red-400">
                Limit reached
              </span>
            )}
          </div>

          <span className="text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
            {loading && !storage
              ? 'Checking usage...'
              : !storage || storage.status === 'unavailable'
                ? 'Usage unavailable'
                : `${formatStorage(storage.usedBytes)} / ${formatStorage(storage.limitBytes)}`}
          </span>

        </summary>

        {/* Accordion Content */}
        <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-3">

          <div className="flex items-center justify-between gap-3">

            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Storage usage
            </span>

            <button
              type="button"
              onClick={() => fetchMedia(searchTerm, page)}
              disabled={loading || uploading}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>

          </div>

          {loading && !storage ? (
            <p className="mt-2 text-xs text-zinc-500">
              Checking storage usage…
            </p>
          ) : !storage || storage.status === 'unavailable' ? (
            <p role="status" className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              Storage usage unavailable. New uploads are temporarily disabled.
            </p>
          ) : (
            <>
              <div className="mt-3 flex justify-between gap-2 text-sm tabular-nums">

                <span className="font-semibold">
                  {formatStorage(storage.usedBytes)} / {formatStorage(storage.limitBytes)}
                </span>

                <span className="text-zinc-500 dark:text-zinc-400">
                  {formatStorage(storage.remainingBytes)} available
                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Estimated storage usage"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(storagePercent)}
                className="mt-2 h-2 overflow-hidden rounded-sm bg-zinc-100 dark:bg-zinc-800"
              >
                <div
                  className={`h-full transition-all duration-300 ${
                    storagePercent >= 100
                      ? 'bg-red-500'
                      : storagePercent >= 80
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                  }`}
                  style={{ width: `${storagePercent}%` }}
                />
              </div>

              <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Cloudinary reported {formatStorage(storage.reportedBytes)}
                {storage.reportedAt
                  ? ` (as of ${storage.reportedAt.slice(0, 10)})`
                  : ''}.
                {' '}The quota estimate also includes recent CMS uploads;
                reports may be delayed.
              </p>

              {storage.status === 'full' && (
                <p role="status" className="mt-2 text-xs text-red-600 dark:text-red-400">
                  Maximum 6 GB storage reached. Delete unused images
                  and wait for the usage report to update.
                </p>
              )}
            </>
          )}
        </div>
      </details>

      {/* Main Content Area */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        <div className={`flex-1 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 overflow-y-auto flex flex-col transition-all duration-300 ${selectedMedia ? 'w-2/3' : 'w-full'}`}>
          <div className="flex-1 p-4">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-400 dark:text-zinc-600" />
              </div>
            ) : mediaList.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-zinc-400 dark:text-zinc-500">
                <ImageIcon className="w-16 h-16 mb-4 opacity-20 dark:opacity-30" />
                <p>No media files found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                {mediaList.map((media) => (
                  <div 
                    key={media.id} 
                    onClick={() => setSelectedMedia(media)}
                    className={`relative aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all group ${selectedMedia?.id === media.id ? 'border-blue-500 dark:border-blue-400 shadow-md ring-2 ring-blue-500/20 dark:ring-blue-400/20' : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-500'}`}
                  >
                    <img 
                      src={resolveAssetUrl(media.thumbnailUrl || media.url)} 
                      alt={media.originalName} 
                      className="w-full h-full object-cover bg-zinc-50 dark:bg-zinc-800"
                      loading="lazy"
                    />
                    {selectedMedia?.id === media.id && (
                      <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-0.5 shadow-sm">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Custom Pagination */}
          {meta?.totalPages > 1 && (
            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-950/50 rounded-b-2xl transition-colors">
              <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                Page {page} of {meta.totalPages}
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    const prevPage = Math.max(1, page - 1);
                    setPage(prevPage);
                    fetchMedia(searchTerm, prevPage);
                  }}
                  disabled={page === 1 || loading}
                  className="px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Prev
                </button>
                <button 
                  onClick={() => {
                    const nextPage = Math.min(meta.totalPages, page + 1);
                    setPage(nextPage);
                    fetchMedia(searchTerm, nextPage);
                  }}
                  disabled={page === meta.totalPages || loading}
                  className="px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-medium rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Attachment Details Panel */}
        {selectedMedia && (
          <div className="w-1/3 bg-zinc-50 dark:bg-zinc-950 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-y-auto hidden md:flex flex-col animate-in slide-in-from-right-4 duration-300 transition-colors">
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-zinc-900 sticky top-0 z-10 transition-colors">
              <h2 className="font-bold text-zinc-800 dark:text-zinc-100">Attachment Details</h2>
              <button onClick={() => setSelectedMedia(null)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-500 dark:text-zinc-400 transition-colors"><X className="w-5 h-5"/></button>
            </div>
            
            <div className="p-6">
              <div className="w-full aspect-video rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 mb-6 shadow-sm">
                <img src={resolveAssetUrl(selectedMedia.url)} alt={selectedMedia.originalName} className="w-full h-full object-contain" />
              </div>

              <div className="space-y-4 text-sm text-zinc-600 dark:text-zinc-400 mb-8">
                <div className="flex gap-2"><strong className="w-24 text-zinc-800 dark:text-zinc-200">File name:</strong> <span className="break-all">{selectedMedia.originalName}</span></div>
                <div className="flex gap-2"><strong className="w-24 text-zinc-800 dark:text-zinc-200">File type:</strong> {selectedMedia.mimeType}</div>
                <div className="flex gap-2"><strong className="w-24 text-zinc-800 dark:text-zinc-200">File size:</strong> {formatBytes(selectedMedia.size)}</div>
                {selectedMedia.width && selectedMedia.height && (
                  <div className="flex gap-2">
                    <strong className="w-24 text-zinc-800 dark:text-zinc-200">Dimensions:</strong> 
                    {selectedMedia.width} x {selectedMedia.height} px <span className="text-zinc-400 ml-1 font-semibold">{getAspectRatio(selectedMedia.width, selectedMedia.height)}</span>
                  </div>
                )}
                <div className="flex gap-2"><strong className="w-24 text-zinc-800 dark:text-zinc-200">Uploaded on:</strong> {new Date(selectedMedia.createdAt).toLocaleDateString()}</div>
                <div className="flex gap-2"><strong className="w-24 text-zinc-800 dark:text-zinc-200">Uploaded by:</strong> {selectedMedia.uploadedBy?.name || 'Admin'}</div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-bold text-zinc-800 dark:text-zinc-200">File URL:</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={resolveAssetUrl(selectedMedia.url)} 
                    className="flex-1 px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-600 dark:text-zinc-300 focus:outline-none transition-colors"
                  />
                </div>
                <button 
                  onClick={() => copyToClipboard(selectedMedia.url)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied to clipboard!' : 'Copy URL to clipboard'}
                </button>
              </div>

              <Can permission="media.delete">
                <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedMedia.id)}
                    title="Delete Permanently"
                    className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </Can>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaLibrary;
