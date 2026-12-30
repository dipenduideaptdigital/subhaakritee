import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, Trash2, X, Send, RotateCcw, Mail, Calendar, MessageSquare, History } from 'lucide-react';
import { dynamicFormsApi } from '../../../api/dynamicForms';
import { usePermission } from '../../../hooks/usePermission';
import { errorMessage, leadName, statusLabel, transitionOptions } from '../../../components/dynamic-forms/formUtils';
import { AdminLabel, input, panel, primary, secondary, Loading, Notice, Pagination, Status } from '../../../components/dynamic-forms/AdminUi';

const statuses = ['NEW', 'IN_PROGRESS', 'RESOLVED', 'SPAM', 'ARCHIVED'];
const when = value => value ? new Date(value).toLocaleString('en-IN') : '—';
const showValue = value => value === undefined || value === null || value === '' ? 'Not provided' : typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
const localBoundary = (value, end = false) => value ? new Date(value + (end ? 'T23:59:59.999' : 'T00:00:00')).toISOString() : undefined;

export default function ContactInbox() {
  const { formId } = useParams();
  return <InboxView key={formId} formId={formId}/>;
}
function InboxView({ formId }) {
  const { hasPermission } = usePermission();
  const canResolve = hasPermission('contact.resolve');
  const canDelete = hasPermission('contact.delete');
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('entry') || '';
  const [entries, setEntries] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [detailRefresh, setDetailRefresh] = useState(0);
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState('');
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;
  const select = id => {
    if (busy.current) return;
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (id) next.set('entry', id); else next.delete('entry');
      return next;
    }, { replace: true });
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setListError('');
    if (startDate && endDate && startDate > endDate) {
      setListError('Start date must not be later than end date.'); setLoading(false); return () => controller.abort();
    }
    const timer = setTimeout(async () => {
      try {
        const query = { page, limit: 15, ...(status ? { status } : {}), ...(search.trim() ? { search: search.trim() } : {}),
          ...(startDate ? { startDate: localBoundary(startDate) } : {}), ...(endDate ? { endDate: localBoundary(endDate, true) } : {}) };
        const result = await (formId === 'all' ? dynamicFormsApi.allEntries(query, controller.signal) : dynamicFormsApi.entries(formId, query, controller.signal));
        if (controller.signal.aborted) return;
        if (page > Math.max(1, result.meta?.totalPages || 1)) { setPage(Math.max(1, result.meta?.totalPages || 1)); return; }
        setEntries(result.data || []); setMeta(result.meta);
      } catch (err) {
        if (!controller.signal.aborted) setListError(errorMessage(err, 'Could not load entries.'));
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [formId, page, search, status, startDate, endDate, refresh]);

  useEffect(() => {
    const controller = new AbortController();
    setDetail(null); setDetailError(''); setActionError(''); setNote(''); setReason('');
    if (!selectedId) { setDetailLoading(false); return () => controller.abort(); }
    setDetailLoading(true);
    dynamicFormsApi.detail(selectedId, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      if (formId !== 'all' && result.data?.formId !== formId) {
        setDetailError('This entry belongs to another form.'); return;
      }
      setDetail(result.data);
      setEntries(previous => previous.map(entry => entry.id === selectedId ? { ...entry, isViewed: true } : entry));
    }).catch(error => {
      if (!controller.signal.aborted) setDetailError(errorMessage(error, 'Could not load entry.'));
    }).finally(() => { if (!controller.signal.aborted) setDetailLoading(false); });
    return () => controller.abort();
  }, [selectedId, formId, detailRefresh]);

  const perform = async (action, value) => {
    if (!detail || busy.current) return;
    if (action === 'remove' ? !canDelete : !canResolve) return;
    if (action === 'remove' && !window.confirm('Anonymize and remove this entry? Submitted values and personal text in its notes will be erased.')) return;
    if (action === 'restore' && reason.trim().length < 5) { setActionError('Enter a restoration reason with at least 5 characters.'); return; }
    if (action === 'note' && !note.trim()) return;
    const target = detail.id;
    busy.current = true; setSaving(true); setActionError('');
    try {
      if (action === 'status') await dynamicFormsApi.status(target, value, 'Status updated via admin panel.');
      if (action === 'restore') await dynamicFormsApi.restore(target, reason.trim());
      if (action === 'note') await dynamicFormsApi.note(target, note.trim());
      if (action === 'remove') await dynamicFormsApi.remove(target);
      setRefresh(current => current + 1);
      if (selectedRef.current === target) {
        if (action === 'remove') setParams(previous => { const next = new URLSearchParams(previous); next.delete('entry'); return next; }, { replace: true });
        else setDetailRefresh(current => current + 1);
      }
    } catch (err) { if (selectedRef.current === target) setActionError(errorMessage(err, 'Action could not be completed.')); }
    finally { busy.current = false; setSaving(false); }
  };

  const visibleDetail = detail && detail.id === selectedId ? detail : null;
  const payload = visibleDetail?.payload || {};
  const fields = visibleDetail?.schemaSnapshot?.fields || visibleDetail?.form?.schema?.fields || [];
  const remaining = Object.keys(payload).filter(key => !fields.some(field => field.key === key));
  const formTitle = formId === 'all' ? 'All entries' : visibleDetail?.form?.title || entries[0]?.form?.title || entries[0]?.form?.name || 'Form entries';
  return <div className="pb-8 text-zinc-900 dark:text-zinc-100">
    <div className={panel + ' overflow-hidden'}>
      <header className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <Link className={secondary + ' shrink-0'} to="/admin/contacts/inbox" aria-label="Back to forms"><ArrowLeft className="w-4 h-4"/></Link>
        <Mail className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true"/>
        <div className="min-w-0"><h1 className="truncate text-base font-semibold tracking-tight" title={formTitle}>{formTitle}</h1><p className="text-xs text-zinc-500">Review submissions and their activity.</p></div>
      </header>
      <div className="grid grid-cols-1 gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(144px,200px)_minmax(144px,200px)]">
        <AdminLabel label="Search"><div className="relative"><Search className="absolute top-3 left-3 w-4 h-4 text-zinc-400"/><input className={input + ' pl-9'} placeholder="Name, email, subject" maxLength={100} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/></div></AdminLabel>
        <AdminLabel label="From"><input type="date" className={input} value={startDate} onChange={e => { setStartDate(e.target.value); setPage(1); }}/></AdminLabel>
        <AdminLabel label="To"><input type="date" className={input} value={endDate} onChange={e => { setEndDate(e.target.value); setPage(1); }}/></AdminLabel>
      </div>
      <div className="grid min-w-0 lg:h-[calc(100dvh_-_300px)] lg:min-h-[460px] lg:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
      <div className={`min-w-0 border-zinc-200 dark:border-zinc-800 lg:min-h-0 lg:border-r flex flex-col ${selectedId ? 'hidden lg:flex' : ''}`}>
        <div className="shrink-0 space-y-2 border-b border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">Submissions</span><span className="text-xs tabular-nums text-zinc-500">{meta?.total ?? 0}</span></div>
          <div role="group" aria-label="Filter submissions by status" className="grid grid-cols-3 gap-1 rounded-md border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950">
            {['', ...statuses].map(value => (
              <button
                type="button"
                key={value || 'all'}
                aria-pressed={status === value}
                onClick={() => { setStatus(value); setPage(1); }}
                className={`min-w-0 rounded px-1 py-2 text-[11px] font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 ${status === value ? 'bg-white text-blue-600 dark:bg-zinc-800 dark:text-blue-400' : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}`}
              >
                {value ? statusLabel(value) : 'All'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 min-h-0 lg:overflow-y-auto">
        {loading ? <Loading/> : listError ? <div className="p-4 space-y-2"><Notice message={listError}/><button type="button" className={secondary} onClick={() => setRefresh(value => value + 1)}>Retry</button></div> : !entries.length ? <p className="p-8 text-sm text-center text-zinc-500">No entries found.</p> : <div className="flex-1 divide-y divide-zinc-100 dark:divide-zinc-800">{entries.map(entry => <button type="button" key={entry.id} disabled={saving} onClick={() => select(entry.id)} aria-pressed={selectedId === entry.id} className={`w-full border-l-2 text-left p-3 transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 ${selectedId === entry.id ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10' : 'border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}>
          <div className="flex items-start justify-between gap-2"><span className="flex gap-2 items-center min-w-0 text-sm font-medium">{!entry.isViewed && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" aria-label="Unread"/>}<span className="truncate">{leadName(entry)}</span></span><Status value={entry.status}/></div>
          <p className="text-xs text-zinc-500 truncate mt-1">{entry.email || entry.form?.name || 'Website submission'}</p><p className="text-xs tabular-nums text-zinc-400 mt-1">{when(entry.createdAt)}</p>
        </button>)}</div>}
        </div>
        <div className="shrink-0"><Pagination page={page} meta={meta} disabled={loading || Boolean(listError)} onChange={setPage}/></div>
      </div>
      <div className={`min-w-0 bg-zinc-50/50 dark:bg-zinc-950 lg:min-h-0 lg:overflow-y-auto ${selectedId ? '' : 'hidden lg:block'}`}>
        {selectedId && <div className="p-3 lg:hidden border-b border-zinc-200 dark:border-zinc-800"><button className={secondary} type="button" disabled={saving} onClick={() => select('')}><ArrowLeft className="w-4 h-4"/>Back to entries</button></div>}
        {detailLoading || (selectedId && !visibleDetail && !detailError) ? <Loading/> : detailError ? <div className="p-4 space-y-3"><Notice message={detailError}/><button className={secondary} onClick={() => setDetailRefresh(value => value + 1)}>Retry</button><button className={secondary} onClick={() => select('')}>Close</button></div> : !visibleDetail ? <div className="flex min-h-[300px] h-full flex-col items-center justify-center gap-2 p-6 text-center"><span className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"><Mail className="h-5 w-5 text-zinc-400" aria-hidden="true"/></span><h2 className="text-sm font-semibold">No entry selected</h2><p className="text-xs text-zinc-500">Select an entry to see the submitted fields.</p></div> :
          <div className="space-y-5 p-4 sm:p-5">
            <div className="flex flex-wrap justify-between gap-3 items-start">
              <div className="min-w-0"><h2 className="font-semibold text-lg break-words">{leadName(visibleDetail)}</h2><p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500"><Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true"/>{when(visibleDetail.createdAt)} · Form version {visibleDetail.formVersion || 1}</p></div>
              <div className="flex items-center gap-2"><Status value={visibleDetail.status}/>{canDelete && <button type="button" className={secondary + ' text-red-600'} disabled={saving} onClick={() => perform('remove')} aria-label="Delete entry"><Trash2 className="w-4 h-4"/></button>}<button type="button" className={secondary} disabled={saving} onClick={() => select('')} aria-label="Close detail"><X className="w-4 h-4"/></button></div>
            </div>
            <Notice message={actionError}/>
            {canResolve && (transitionOptions[visibleDetail.status] || []).length > 0 && <AdminLabel label="Update status"><select className={input} disabled={saving} value="" onChange={e => { if (e.target.value) perform('status', e.target.value); }}><option value="">Choose allowed transition</option>{transitionOptions[visibleDetail.status].map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></AdminLabel>}
            {canResolve && ['SPAM', 'ARCHIVED'].includes(visibleDetail.status) && <div className="border border-zinc-200 dark:border-zinc-800 rounded-md p-3 space-y-2"><AdminLabel label="Restoration reason"><textarea className={input} rows={2} maxLength={1000} disabled={saving} value={reason} onChange={e => setReason(e.target.value)}/></AdminLabel><button type="button" className={secondary} disabled={saving || reason.trim().length < 5} onClick={() => perform('restore')}><RotateCcw className="w-4 h-4"/>Restore to in progress</button></div>}
            <dl className="grid grid-cols-1 gap-3">
              {fields.map(field => <div key={field.id || field.key} className={panel + ' min-w-0 p-4'}><dt className="mb-2 break-words text-xs font-semibold uppercase tracking-wide text-zinc-500">{field.label}</dt><dd className="min-w-0 whitespace-pre-wrap break-words text-sm">{showValue(payload[field.key])}</dd></div>)}
              {remaining.map(key => <div key={key} className={panel + ' min-w-0 p-4'}><dt className="mb-2 break-words text-xs font-semibold uppercase tracking-wide text-zinc-500">{key} (legacy)</dt><dd className="min-w-0 whitespace-pre-wrap break-words text-sm">{showValue(payload[key])}</dd></div>)}
              <div className={panel + ' min-w-0 p-4'}><dt className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Source page</dt><dd className="break-all text-sm">{visibleDetail.sourcePage || 'Not recorded'}</dd></div>
            </dl>
            <section className="space-y-3"><h3 className="flex items-center gap-2 text-sm font-semibold"><MessageSquare className="h-4 w-4 text-zinc-500" aria-hidden="true"/>Internal notes</h3>
              {!(visibleDetail.internalNotes || visibleDetail.notes)?.length && <p className="text-sm text-zinc-500">No notes yet.</p>}
              {(visibleDetail.internalNotes || visibleDetail.notes || []).map(item => <div key={item.id} className="border border-zinc-200 dark:border-zinc-800 rounded-md p-3 text-sm"><div className="flex flex-wrap justify-between gap-2 text-xs text-zinc-500"><span>{item.author?.name || 'Admin'}</span><time>{when(item.createdAt)}</time></div><p className="whitespace-pre-wrap break-words mt-2">{item.note ?? item.text}</p></div>)}
              {canResolve && <form onSubmit={e => { e.preventDefault(); perform('note'); }} className="flex gap-2"><input aria-label="Internal note" maxLength={2000} className={input} value={note} disabled={saving} placeholder="Add an internal note…" onChange={e => setNote(e.target.value)}/><button type="submit" className={primary} disabled={saving || !note.trim()}><Send className="w-4 h-4"/>Add</button></form>}
            </section>
            <section className="space-y-3"><h3 className="flex items-center gap-2 text-sm font-semibold"><History className="h-4 w-4 text-zinc-500" aria-hidden="true"/>Status history</h3>
              {!(visibleDetail.auditLogs || []).length && <p className="text-sm text-zinc-500">No status history.</p>}
              {(visibleDetail.auditLogs || []).map(log => <div className="border-l-2 border-zinc-200 dark:border-zinc-700 pl-3 py-1 text-sm" key={log.id}><p>{statusLabel(log.fromStatus)} → {statusLabel(log.toStatus)}</p><p className="text-xs text-zinc-500">{log.actor?.name || 'System'} · {when(log.createdAt)}</p>{log.note && <p className="whitespace-pre-wrap break-words text-sm mt-1">{log.note}</p>}</div>)}
            </section>
          </div>}
      </div>
      </div>
    </div>
  </div>;
}
