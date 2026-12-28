import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Settings } from 'lucide-react';
import FooterCustomization from './FooterCustomization';
import apiClient from '../../api/client';
import { makeFooterSnapshot, snapshotFromNormal, isSafeFooterLink } from '../../config/footerDefaults';
import { validateFooterLegalLinks } from '../../config/footerLegalLinks';

const button = 'inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50';

function validateFooter(data) {
  const legalError = validateFooterLegalLinks(data.legalLinks);
  if (legalError) return legalError;
  for (const field of ['instagram', 'twitter', 'facebook', 'linkedin', 'developerCreditUrl']) {
    if (data[field] && !isSafeFooterLink(data[field], true)) return 'Use a full HTTP(S) URL for ' + field + '.';
  }
  for (const field of ['privacyPolicyUrl', 'termsAndConditionsUrl']) {
    const url = data[field];
    if (url && (!isSafeFooterLink(url) || (!url.startsWith('/') && !/^https?:\/\//i.test(url)))) return 'Use an internal page path or HTTP(S) URL for legal links.';
  }
  for (const key of ['links1', 'links2']) {
    for (const link of data[key]) {
      if (link.url && !isSafeFooterLink(link.url)) return 'Enter a safe URL for every navigation link.';
    }
  }
  const limits = {description: 1000, locationHeading: 100, address: 500, phone: 100, phone2: 100, email: 100, email2: 100, instagram: 255, twitter: 255, facebook: 255, linkedin: 255, copyrightText: 255, developerCreditUrl: 255, privacyPolicyName: 100, termsAndConditionsName: 100, privacyPolicyUrl: 2048, termsAndConditionsUrl: 2048, linksTitle1: 100, linksTitle2: 100};
  for (const [key, max] of Object.entries(limits)) {
    if (data[key].length > max) return key + ' exceeds ' + max + ' characters.';
  }
  for (const key of ['links1', 'links2']) {
    if (data[key].some(link => (link.label || '').length > 100 || (link.url || '').length > 255)) return 'Link labels must be at most 100 and URLs at most 255 characters.';
  }
  return '';
}

function FooterDialog({ initial, onApply, onClose }) {
  const [draft, setDraft] = useState(() => makeFooterSnapshot(initial));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);
  const requestRef = useRef(null);
  const titleId = useId();
  const dirty = JSON.stringify(draft) !== JSON.stringify(makeFooterSnapshot(initial));
  const requestClose = () => {
    if (!dirty || window.confirm('Discard unsaved footer changes?')) onClose();
  };
  const closeRef = useRef(requestClose);
  useEffect(() => { closeRef.current = requestClose; });
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector('button')?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
      if (event.key !== 'Tab') return;
      const nodes = [...(panelRef.current?.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href]') || [])].filter(node => node.getClientRects().length);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !panelRef.current.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      requestRef.current?.abort();
      document.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);
  const reset = async () => {
    if (loading || !window.confirm('Replace this page’s footer draft with the current normal footer?')) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true); setError('');
    try {
      const { data } = await apiClient.get('/cms/section/homepage_footer', { signal: controller.signal });
      if (!controller.signal.aborted) setDraft(snapshotFromNormal(data.data?.content || {}));
    } catch (err) {
      if (!controller.signal.aborted) setError(err.response?.data?.message || 'Could not read the normal footer. Your draft is unchanged.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };
  const editLinks = (key, transform) => setDraft(prev => ({ ...prev, [key]: transform(prev[key]) }));
  const apply = () => {
    const message = validateFooter(draft);
    if (message) { setError(message); return; }
    onApply(makeFooterSnapshot(draft));
  };
  return createPortal(
    <div className="fixed inset-0 z-[10050] bg-zinc-950/60 flex items-center justify-center p-3 sm:p-6">
      <section ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 w-full max-w-5xl max-h-[92dvh] rounded-lg border border-zinc-200 dark:border-zinc-700 flex flex-col overflow-hidden">
        <header className="px-4 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between gap-4 items-start">
          <div><h2 id={titleId} className="font-semibold text-lg tracking-tight">Landing page footer</h2><p className="text-sm text-zinc-500 mt-1">Changes apply to this page only. Apply changes, then publish the page in Puck.</p></div>
          <button type="button" className={button} aria-label="Close footer editor" onClick={requestClose}><X className="w-4 h-4"/></button>
        </header>
        <div className="overflow-y-auto min-h-0 p-4 sm:p-6 space-y-4">
          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button type="button" className={button} disabled={loading} onClick={reset}>{loading ? 'Loading normal footer…' : 'Copy current normal footer'}</button>
          <fieldset disabled={loading} className="min-w-0">
            <FooterCustomization footerData={draft}
              onChange={event => { const { name, value } = event.target; setDraft(prev => ({ ...prev, [name]: value })); }}
              onLinkChange={(key, index, field, value) => editLinks(key, links => links.map((link, i) => i === index ? { ...link, [field]: value } : link))}
              onAddLink={key => editLinks(key, links => [...links, key === 'legalLinks'
                ? { label: '', url: '' }
                : { label: 'New Link', url: '#' }])}
              onDeleteLink={(key, index) => editLinks(key, links => links.filter((_, i) => i !== index))}
              onMoveLink={(key, index, nextIndex) => editLinks(key, links => {
                if (index < 0 || nextIndex < 0 || index >= links.length || nextIndex >= links.length) return links;
                const next = [...links]; const [moved] = next.splice(index, 1); next.splice(nextIndex, 0, moved); return next;
              })}
              onSwapColumns={() => setDraft(prev => ({ ...prev, reverseLinkColumns: !prev.reverseLinkColumns }))} />
          </fieldset>
        </div>
        <footer className="px-4 sm:px-6 py-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap justify-end gap-2">
          <button type="button" className={button} onClick={requestClose}>Cancel</button>
          <button type="button" disabled={loading} onClick={apply} className="rounded-md bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white font-semibold text-sm px-4 py-2 hover:opacity-90 disabled:opacity-50">Apply footer changes</button>
        </footer>
      </section>
    </div>, document.body
  );
}

export default function LandingFooterField({ value, onChange, readOnly = false }) {
  const [open, setOpen] = useState(false);
  return <div className="space-y-2">
    <p className="text-xs text-zinc-500">This footer is stored with the current landing page.</p>
    <button type="button" className={button + ' w-full justify-center'} disabled={readOnly} onClick={() => setOpen(true)}><Settings className="w-4 h-4"/>Edit landing footer</button>
    {open && <FooterDialog initial={value} onClose={() => setOpen(false)} onApply={footer => { onChange(footer); setOpen(false); }}/>}
  </div>;
}