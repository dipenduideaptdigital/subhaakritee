import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, Trash2, X, Send, RotateCcw } from 'lucide-react';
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
  return <div className="space-y-4 pb-10 text-zinc-900 dark:text-zinc-100">
    <header className="flex items-center gap-3"><Link className={secondary} to="/admin/contacts/inbox" aria-label="Back to forms"><ArrowLeft className="w-4 h-4"/></Link><div><h1 className="text-xl font-semibold tracking-tight">{formTitle}</h1><p className="text-sm text-zinc-500">Review submissions and their activity.</p></div></header>
    <div className={panel + ' p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3'}>
      <AdminLabel label="Search"><div className="relative"><Search className="absolute top-3 left-3 w-4 h-4 text-zinc-400"/><input className={input + ' pl-9'} placeholder="Name, email, subject" maxLength={100} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/></div></AdminLabel>
      <AdminLabel label="Status"><select className={input} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></AdminLabel>
      <AdminLabel label="From"><input type="date" className={input} value={startDate} onChange={e => { setStartDate(e.target.value); setPage(1); }}/></AdminLabel>
      <AdminLabel label="To"><input type="date" className={input} value={endDate} onChange={e => { setEndDate(e.target.value); setPage(1); }}/></AdminLabel>
    </div>
    <div className={panel + ' grid lg:grid-cols-[minmax(280px,320px)_minmax(0,1fr)] min-h-[540px] overflow-hidden'}>
      <div className={`border-zinc-200 dark:border-zinc-800 lg:border-r flex flex-col ${selectedId ? 'hidden lg:flex' : ''}`}>
        <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-500">Submissions</div>
        {loading ? <Loading/> : listError ? <div className="p-4 space-y-2"><Notice message={listError}/><button type="button" className={secondary} onClick={() => setRefresh(value => value + 1)}>Retry</button></div> : !entries.length ? <p className="p-8 text-sm text-center text-zinc-500">No entries found.</p> : <div className="flex-1 divide-y divide-zinc-100 dark:divide-zinc-800">{entries.map(entry => <button type="button" key={entry.id} disabled={saving} onClick={() => select(entry.id)} aria-pressed={selectedId === entry.id} className={`w-full text-left p-3 transition-colors ${selectedId === entry.id ? 'bg-zinc-100 dark:bg-zinc-800' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50'}`}>
          <div className="flex items-start justify-between gap-2"><span className="flex gap-2 items-center min-w-0 text-sm font-medium">{!entry.isViewed && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" aria-label="Unread"/>}<span className="truncate">{leadName(entry)}</span></span><Status value={entry.status}/></div>
          <p className="text-xs text-zinc-500 truncate mt-1">{entry.email || entry.form?.name || 'Website submission'}</p><p className="text-xs tabular-nums text-zinc-400 mt-1">{when(entry.createdAt)}</p>
        </button>)}</div>}
        <Pagination page={page} meta={meta} disabled={loading || Boolean(listError)} onChange={setPage}/>
      </div>
      <div className={`min-w-0 ${selectedId ? '' : 'hidden lg:block'}`}>
        {selectedId && <div className="p-3 lg:hidden border-b border-zinc-200 dark:border-zinc-800"><button className={secondary} type="button" disabled={saving} onClick={() => select('')}><ArrowLeft className="w-4 h-4"/>Back to entries</button></div>}
        {detailLoading || (selectedId && !visibleDetail && !detailError) ? <Loading/> : detailError ? <div className="p-4 space-y-3"><Notice message={detailError}/><button className={secondary} onClick={() => setDetailRefresh(value => value + 1)}>Retry</button><button className={secondary} onClick={() => select('')}>Close</button></div> : !visibleDetail ? <div className="flex h-full min-h-[300px] justify-center items-center text-sm text-zinc-500 p-6">Select an entry to see the submitted fields.</div> :
          <div className="space-y-5 p-4 sm:p-6">
            <div className="flex flex-wrap justify-between gap-3 items-start">
              <div className="min-w-0"><h2 className="font-semibold text-lg break-words">{leadName(visibleDetail)}</h2><p className="text-xs text-zinc-500 mt-1">{when(visibleDetail.createdAt)} · Form version {visibleDetail.formVersion || 1}</p></div>
              <div className="flex items-center gap-2"><Status value={visibleDetail.status}/>{canDelete && <button type="button" className={secondary + ' text-red-600'} disabled={saving} onClick={() => perform('remove')} aria-label="Delete entry"><Trash2 className="w-4 h-4"/></button>}<button type="button" className={secondary} disabled={saving} onClick={() => select('')} aria-label="Close detail"><X className="w-4 h-4"/></button></div>
            </div>
            <Notice message={actionError}/>
            {canResolve && (transitionOptions[visibleDetail.status] || []).length > 0 && <AdminLabel label="Update status"><select className={input} disabled={saving} value="" onChange={e => { if (e.target.value) perform('status', e.target.value); }}><option value="">Choose allowed transition</option>{transitionOptions[visibleDetail.status].map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></AdminLabel>}
            {canResolve && ['SPAM', 'ARCHIVED'].includes(visibleDetail.status) && <div className="border border-zinc-200 dark:border-zinc-800 rounded-md p-3 space-y-2"><AdminLabel label="Restoration reason"><textarea className={input} rows={2} maxLength={1000} disabled={saving} value={reason} onChange={e => setReason(e.target.value)}/></AdminLabel><button type="button" className={secondary} disabled={saving || reason.trim().length < 5} onClick={() => perform('restore')}><RotateCcw className="w-4 h-4"/>Restore to in progress</button></div>}
            <dl className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {fields.map(field => <div key={field.id || field.key} className="py-3 grid sm:grid-cols-[minmax(120px,1fr)_2fr] gap-2"><dt className="text-sm text-zinc-500 break-words">{field.label}</dt><dd className="text-sm whitespace-pre-wrap break-words min-w-0">{showValue(payload[field.key])}</dd></div>)}
              {remaining.map(key => <div key={key} className="py-3 grid sm:grid-cols-[minmax(120px,1fr)_2fr] gap-2"><dt className="text-sm text-zinc-500 break-words">{key} (legacy)</dt><dd className="text-sm whitespace-pre-wrap break-words min-w-0">{showValue(payload[key])}</dd></div>)}
              <div className="py-3 grid sm:grid-cols-[minmax(120px,1fr)_2fr] gap-2"><dt className="text-sm text-zinc-500">Source page</dt><dd className="text-sm break-all">{visibleDetail.sourcePage || 'Not recorded'}</dd></div>
            </dl>
            <section className="space-y-3"><h3 className="font-semibold text-sm">Internal notes</h3>
              {!(visibleDetail.internalNotes || visibleDetail.notes)?.length && <p className="text-sm text-zinc-500">No notes yet.</p>}
              {(visibleDetail.internalNotes || visibleDetail.notes || []).map(item => <div key={item.id} className="border border-zinc-200 dark:border-zinc-800 rounded-md p-3 text-sm"><div className="flex flex-wrap justify-between gap-2 text-xs text-zinc-500"><span>{item.author?.name || 'Admin'}</span><time>{when(item.createdAt)}</time></div><p className="whitespace-pre-wrap break-words mt-2">{item.note ?? item.text}</p></div>)}
              {canResolve && <form onSubmit={e => { e.preventDefault(); perform('note'); }} className="flex gap-2"><input aria-label="Internal note" maxLength={2000} className={input} value={note} disabled={saving} placeholder="Add an internal note…" onChange={e => setNote(e.target.value)}/><button type="submit" className={primary} disabled={saving || !note.trim()}><Send className="w-4 h-4"/>Add</button></form>}
            </section>
            <section className="space-y-3"><h3 className="font-semibold text-sm">Status history</h3>
              {!(visibleDetail.auditLogs || []).length && <p className="text-sm text-zinc-500">No status history.</p>}
              {(visibleDetail.auditLogs || []).map(log => <div className="border-l-2 border-zinc-200 dark:border-zinc-700 pl-3 py-1 text-sm" key={log.id}><p>{statusLabel(log.fromStatus)} → {statusLabel(log.toStatus)}</p><p className="text-xs text-zinc-500">{log.actor?.name || 'System'} · {when(log.createdAt)}</p>{log.note && <p className="whitespace-pre-wrap break-words text-sm mt-1">{log.note}</p>}</div>)}
            </section>
          </div>}
      </div>
    </div>
  </div>;
}