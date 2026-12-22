import React, { useEffect, useId, useState } from 'react';
import { ChevronDown, Star, ArrowRight, MessageSquare } from 'lucide-react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { blogsApi } from '../../api/blogs';

const PAGE_SIZE = 5;
const emptyForm = { name: '', message: '', rating: null };
const emptySummary = { total: 0, ratingCount: 0, averageRating: null };
const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const fieldClass = 'w-full border border-zinc-300 rounded-sm bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#b58b00] focus:ring-2 focus:ring-[#ffc300]/30 transition';

const Stars = ({ value }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map(n => (
      <Star key={n} aria-hidden="true" className={`w-3.5 h-3.5 ${n <= value ? 'fill-[#ffc300] text-[#b98b00]' : 'text-zinc-300'}`} />
    ))}
  </span>
);

const BlogCommentSection = ({ slug }) => {
  const panelId = useId();
  const nameId = useId();
  const commentId = useId();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(emptySummary);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    blogsApi.getPublicComments(slug, { page, limit: PAGE_SIZE })
      .then(response => {
        if (!active) return;
        setItems(response.data.items);
        setSummary(response.data.summary);
        setTotalPages(response.meta.totalPages);
        setHidden(false);
        if (page > 1 && page > response.meta.totalPages) setPage(Math.max(1, response.meta.totalPages));
      })
      .catch(error => {
        if (!active) return;
        if (error.response?.status === 404) setHidden(true);
        else setLoadError('Comments could not be loaded. Please try again.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug, page, reload]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (form.name.trim().length < 2 || form.message.trim().length < 3) {
      setFeedback({ type: 'error', text: 'Enter your name and a comment of at least 3 characters.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      let recaptchaToken;
      if (import.meta.env.VITE_RECAPTCHA_SITE_KEY) {
        if (!executeRecaptcha) throw new Error('Security verification is loading. Please try again.');
        recaptchaToken = await executeRecaptcha('blog_comment');
      }
      const response = await blogsApi.submitComment(slug, {
        name: form.name.trim(), message: form.message.trim(), rating: form.rating,
        ...(recaptchaToken ? { recaptchaToken } : {}),
      });
      setForm(emptyForm);
      setOpen(false);
      setFeedback({ type: 'success', text: response.message || 'Thanks! Your comment is awaiting approval.' });
    } catch (error) {
      if (error.response?.status === 404) {
        setHidden(true);
      } else {
        setFeedback({ type: 'error', text: error.response?.data?.message || error.message || 'Unable to submit. Please try again.' });
      }
    } finally { setSubmitting(false); }
  };

  if (hidden) return null;
  return (
    <section className="container mx-auto px-4 md:px-8 max-w-7xl pb-8 md:pb-12 pt-2 text-zinc-900" aria-labelledby={`${panelId}-title`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 min-w-0 border-t border-zinc-200 pt-6 md:pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 id={`${panelId}-title`} className="font-['Outfit'] text-2xl md:text-[30px] leading-tight font-semibold tracking-tight">Comments &amp; reviews</h2>
              <p className="text-sm text-zinc-500 mt-2">Share your thoughts on this article.</p>
            </div>
            {!loading && !loadError && (
              <div className="flex items-center gap-3 text-sm text-zinc-500 tabular-nums">
                {summary.ratingCount > 0 && (
                  <span className="inline-flex gap-1.5 items-center text-zinc-900 font-medium" title={`${summary.ratingCount} ratings`}>
                    <Star className="w-4 h-4 fill-[#ffc300] text-[#b98b00]" aria-hidden="true" />
                    {Number(summary.averageRating).toFixed(1)} <span className="font-normal text-zinc-500">({summary.ratingCount})</span>
                  </span>
                )}
                <span>{summary.total} {summary.total === 1 ? 'comment' : 'comments'}</span>
              </div>
            )}
          </div>

          <div className="border border-zinc-200 rounded-md">
            <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => { setOpen(v => !v); if (feedback?.type === 'error') setFeedback(null); }}
              className="w-full flex items-center gap-3 text-left p-4 hover:bg-zinc-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc300] focus-visible:ring-inset rounded-md">
              <MessageSquare className="w-5 h-5 text-zinc-600 shrink-0" aria-hidden="true" />
              <span className="flex-1 text-sm font-semibold">Write a comment or review</span>
              <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            <div id={panelId} hidden={!open}>
              <form onSubmit={handleSubmit} className="border-t border-zinc-200 p-4 md:p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 md:gap-8">
                  <div>
                    <label htmlFor={nameId} className="block text-sm font-medium mb-2">Name <span className="text-zinc-500">*</span></label>
                    <input id={nameId} name="name" autoComplete="name" required minLength={2} maxLength={100} value={form.name}
                      placeholder="Your name" onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={fieldClass} />
                  </div>
                  <fieldset>
                    <legend className="text-sm font-medium mb-2">Rating <span className="font-normal text-zinc-500">(optional)</span></legend>
                    <div className="flex items-center gap-1 min-h-10">
                      {[1, 2, 3, 4, 5].map(n => (
                        <button key={n} type="button" aria-label={`Rate ${n} out of 5 stars`} aria-pressed={form.rating === n}
                          className="p-2 -mx-0.5 rounded-sm text-zinc-400 hover:text-[#b98b00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffc300] transition-colors"
                          onClick={() => setForm(p => ({ ...p, rating: p.rating === n ? null : n }))}>
                          <Star className={`w-5 h-5 ${n <= (form.rating ?? 0) ? 'fill-[#ffc300] text-[#b98b00]' : ''}`} aria-hidden="true" />
                        </button>
                      ))}
                      {form.rating !== null && <button type="button" onClick={() => setForm(p => ({ ...p, rating: null }))} className="ml-2 text-xs text-zinc-600 underline underline-offset-2">Clear</button>}
                    </div>
                  </fieldset>
                </div>
                <div>
                  <label htmlFor={commentId} className="block text-sm font-medium mb-2">Comment <span className="text-zinc-500">*</span></label>
                  <textarea id={commentId} name="message" required minLength={3} maxLength={2000} rows={4}
                    value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder="What did you think of this article?" className={`${fieldClass} resize-y min-h-24`} />
                  <p className="text-right text-xs text-zinc-500 tabular-nums">{form.message.length}/2000</p>
                </div>
                {feedback?.type === 'error' && <p role="alert" className="text-sm text-red-700">{feedback.text}</p>}
                <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 bg-[#ffc300] hover:bg-[#e8b100] active:bg-[#dba600] text-zinc-950 text-sm font-semibold px-4 py-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b58b00] focus-visible:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed">
                  {submitting ? 'Submitting…' : 'Submit comment'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
          {feedback?.type === 'success' && <p role="status" className="mt-4 text-sm text-zinc-700 border-l-2 border-[#ffc300] pl-3">{feedback.text}</p>}

          <div className="mt-4" aria-live="polite" aria-busy={loading}>
            {loading ? (
              <p className="py-4 text-sm text-zinc-500">Loading comments…</p>
            ) : loadError ? (
              <p className="py-4 text-sm text-zinc-600">{loadError} <button type="button" onClick={() => setReload(n => n + 1)} className="font-semibold underline underline-offset-2">Retry</button></p>
            ) : items.length === 0 ? (
              <p className="py-4 text-sm text-zinc-500">No comments yet. Be the first to share your thoughts.</p>
            ) : (
              <ul className="divide-y divide-zinc-200">
                {items.map(item => (
                  <li key={item.id} className="py-4 flex flex-col gap-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm font-semibold break-words max-w-full">{item.name}</span>
                      <time dateTime={item.createdAt} className="text-xs text-zinc-500">{dateFormat.format(new Date(item.createdAt))}</time>
                      {item.rating != null && <Stars value={item.rating} />}
                    </div>
                    <p className="text-sm md:text-base text-zinc-700 leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{item.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {!loading && !loadError && totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-zinc-200 pt-4 text-sm">
              <span className="text-zinc-500 tabular-nums">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="border border-zinc-300 px-3 py-2 rounded-sm disabled:opacity-40 hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#ffc300]">Previous</button>
                <button type="button" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="border border-zinc-300 px-3 py-2 rounded-sm disabled:opacity-40 hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-[#ffc300]">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default BlogCommentSection;