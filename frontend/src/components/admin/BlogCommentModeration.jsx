import React, { useEffect, useState } from 'react';
import { blogsApi } from '../../api/blogs';

const filters = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: '', label: 'All' },
];
const control = 'border border-zinc-200 dark:border-zinc-700 rounded-sm px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors';

const BlogCommentModeration = ({ blogId }) => {
  const [status, setStatus] = useState('PENDING');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pending, setPending] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    blogsApi.getAdminComments(blogId, { page, limit: 10, ...(status ? { status } : {}) })
      .then(response => {
        if (!active) return;
        setItems(response.data.items);
        setPending(response.data.pendingCount);
        setTotalPages(response.meta.totalPages);
        if (page > 1 && page > response.meta.totalPages) setPage(Math.max(1, response.meta.totalPages));
      })
      .catch(error => {
        if (active) setLoadError(error.response?.data?.message || 'Unable to load feedback.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [blogId, status, page, revision]);

  const moderate = async (commentId, nextStatus) => {
    setBusy(commentId);
    setActionError('');
    try {
      await blogsApi.moderateComment(blogId, commentId, nextStatus);
      setRevision(n => n + 1);
    } catch (error) {
      setActionError(error.response?.data?.message || 'Unable to update this comment. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const removeComment = async (commentId) => {
    if (busy || loading) return;
    if (!window.confirm('Permanently delete this comment? This cannot be undone.')) return;

    setBusy(commentId);
    setActionError('');
    try {
      await blogsApi.deleteComment(blogId, commentId);
      setItems(current => current.filter(item => item.id !== commentId));
      setRevision(n => n + 1);
    } catch (error) {
      setActionError(error.response?.data?.message || 'Unable to delete this comment. Try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="border border-zinc-200 dark:border-zinc-800 rounded-md bg-white dark:bg-zinc-900 p-4 md:p-6 text-zinc-900 dark:text-zinc-100">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Manage comments &amp; reviews</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Approve feedback to make it visible on the article, or reject it to keep it private.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm tabular-nums text-zinc-600 dark:text-zinc-300">
            {loading
              ? 'Loading...'
              : loadError
              ? 'Unavailable'
              : `${pending} pending`}
          </span>

          <button
            type="button"
            disabled={loading || !!busy}
            onClick={() => setRevision(n => n + 1)}
            className={control}
          >
            Refresh
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        {filters.map(filter => (
          <button key={filter.value} type="button" aria-pressed={filter.value === status} onClick={() => { setStatus(filter.value); setPage(1); setActionError(''); }}
            className={`${control} ${status === filter.value ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-200 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-300' : ''}`}>
            {filter.label}
          </button>
        ))}
      </div>
      {actionError && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-4">{actionError}</p>}
      <div aria-live="polite" aria-busy={loading}>
        {loading ? <p className="py-8 text-sm text-zinc-500">Loading feedback…</p>
          : loadError ? <p className="py-8 text-sm text-zinc-500">{loadError} <button type="button" className="underline" onClick={() => setRevision(n => n + 1)}>Retry</button></p>
          : items.length === 0 ? <p className="py-8 text-sm text-zinc-500">No {status ? status.toLowerCase() + ' ' : ''}comments.</p>
          : <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {items.map(item => (
              <li key={item.id} className="py-4 flex flex-col gap-3">
                <div className="flex flex-wrap gap-x-3 gap-y-1 items-center">
                  <span className="font-semibold text-sm break-words max-w-full">{item.name}</span>
                  <span className="text-xs text-zinc-500">{new Date(item.createdAt).toLocaleString('en-IN')}</span>
                  {item.rating != null && <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 tabular-nums">{item.rating}/5 stars</span>}
                  <span className="text-xs text-zinc-500 capitalize">{item.status.toLowerCase()}</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap [overflow-wrap:anywhere]">{item.message}</p>
                <div className="flex flex-wrap gap-2">
                  {item.status !== 'APPROVED' && <button type="button" disabled={!!busy} onClick={() => moderate(item.id, 'APPROVED')} className="rounded-sm bg-blue-600 text-white px-3 py-2 text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-colors">Approve</button>}
                  {item.status !== 'REJECTED' && <button type="button" disabled={!!busy} onClick={() => moderate(item.id, 'REJECTED')} className={control}>Reject / hide</button>}
                  {item.status !== 'PENDING' && <button type="button" disabled={!!busy} onClick={() => moderate(item.id, 'PENDING')} className={control}>Move to pending</button>}
                  <button
                    type="button"
                    disabled={!!busy || loading}
                    onClick={() => removeComment(item.id)}
                    className="border border-red-200 dark:border-red-900/60 rounded-sm px-3 py-2 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors"
                  >
                    Delete
                  </button>
                  {busy === item.id && <span className="text-xs text-zinc-500 self-center">Saving…</span>}
                </div>
              </li>
            ))}
          </ul>}
      </div>
      {!loading && !loadError && totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-4">
          <span className="text-xs text-zinc-500 tabular-nums">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button type="button" className={control} disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <button type="button" className={control} disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      )}
    </section>
  );
};

export default BlogCommentModeration;