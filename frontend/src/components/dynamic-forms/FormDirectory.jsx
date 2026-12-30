import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Archive, Edit3, ArrowRight, Search, Inbox, LayoutList, MessageSquare } from 'lucide-react';
import { dynamicFormsApi } from '../../api/dynamicForms';
import { usePermission } from '../../hooks/usePermission';
import { errorMessage } from './formUtils';
import { panel, input, secondary, Loading, Notice, Pagination, Status } from './AdminUi';

export default function FormDirectory({ entries = false }) {
  const { hasPermission } = usePermission();
  const [forms, setForms] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [archiving, setArchiving] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setFailed(false);
    const timer = setTimeout(async () => {
      try {
        const query = { page, limit: 12, ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}) };
        const res = await (entries ? dynamicFormsApi.entriesForms(query, controller.signal) : dynamicFormsApi.list(query, controller.signal));
        if (controller.signal.aborted) return;
        const maxPage = Math.max(1, res.meta?.totalPages || 1);
        if (page > maxPage) { setPage(maxPage); return; }
        setForms(res.data || []); setMeta(res.meta);
      } catch (err) {
        if (!controller.signal.aborted) { setFailed(true); setError(errorMessage(err, 'Could not load forms.')); }
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [entries, page, search, status, refresh]);
  const archive = async id => {
    if (archiving || !window.confirm('Archive this form? It will stop accepting submissions, but its entries and page references will be retained.')) return;
    setArchiving(id); setError('');
    try { await dynamicFormsApi.archive(id); setRefresh(value => value + 1); }
    catch (err) { setError(errorMessage(err, 'Could not archive form.')); }
    finally { setArchiving(null); }
  };
  const HeaderIcon = entries ? Inbox : LayoutList;
  return <div className="space-y-4 pb-10 text-zinc-900 dark:text-zinc-100">
    <header className={panel + ' flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6'}>
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600 dark:border-blue-900/50 dark:bg-blue-500/10 dark:text-blue-400">
          <HeaderIcon className="h-5 w-5" aria-hidden="true"/>
        </div>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">{entries ? 'Form Entries' : 'Manage Forms'}</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{entries ? 'Choose a form to review submissions.' : 'Manage form definitions, status and assignment.'}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {entries && <Link to="/admin/contacts/inbox/all" className={secondary}><Inbox className="w-4 h-4"/>All entries</Link>}
        {hasPermission('contact_form.create') && (
          <Link
            to="/admin/contact-forms/create"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <Plus className="h-4 w-4" />
            Create form
          </Link>
        )}
      </div>
    </header>
    <Notice message={error}/>
    <div className={entries ? 'space-y-4' : panel + ' overflow-hidden'}>
      <div className={(entries ? panel : 'border-b border-zinc-200 dark:border-zinc-800') + ' flex flex-col sm:flex-row items-stretch gap-3 p-4'}>
        <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400"/><input aria-label="Search forms" className={input + ' pl-9'} maxLength={100} placeholder="Search forms…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/></div>
        <select aria-label="Form status" className={input + ' sm:w-44'} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select>
      </div>
      {loading ? <div className={entries ? panel : ''}><Loading/></div> : failed ? <div className={(entries ? panel : '') + ' p-6 text-center'}><button className={secondary} onClick={() => setRefresh(value => value + 1)}>Retry</button></div> : !forms.length ? (
        <div className={(entries ? panel : '') + ' flex flex-col items-center justify-center gap-2 px-4 py-12 text-center'}>
          <Inbox className="h-7 w-7 text-zinc-400" aria-hidden="true"/>
          <p className="text-sm font-medium">No forms found.</p>
          <p className="text-xs text-zinc-500">{search || status ? 'Try a different search or status.' : 'Create a form to get started.'}</p>
        </div>
      ) : entries ?
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {forms.map(form => (
            <Link
              key={form.id}
              to={`/admin/contacts/inbox/${form.id}`}
              className={panel + ' group flex min-w-0 flex-col p-4 transition-colors hover:border-blue-400 dark:hover:border-blue-500/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <MessageSquare className="h-5 w-5" aria-hidden="true"/>
                </span>
                <Status value={form.status}/>
              </div>
              <div className="my-4 min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold" title={form.title || form.name}>{form.title || form.name}</h2>
                <div className="mt-1 flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                  <span className="min-w-0 truncate">/{form.slug}</span>
                  <span className="shrink-0 tabular-nums">v{form.version}</span>
                </div>
              </div>
              <div className="flex items-end justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                <div className="min-w-0">
                  <span className="block text-2xl font-semibold leading-none tabular-nums">{form._count?.submissions || 0}</span>
                  <span className="mt-1 block text-xs text-zinc-500">Entries</span>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400" aria-hidden="true"/>
              </div>
            </Link>
          ))}
        </div> :
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-zinc-50 text-left text-xs text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-400">
              <tr>
                {['Form title', 'Slug', 'Status', 'Entries'].map(label => <th key={label} scope="col" className={`px-4 py-3 font-medium uppercase tracking-wide ${label === 'Entries' ? 'text-center' : ''}`}>{label}</th>)}
                <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {forms.map(form => {
                const title = form.title || form.name;
                const entryCount = form._count?.submissions ?? 0;

                return (
                  <tr key={form.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold break-words">{title}</p>
                        <span className="font-mono text-xs text-zinc-500 tabular-nums">v{form.version}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 break-all font-mono text-xs text-zinc-500">/{form.slug}</td>
                    <td className="px-4 py-4"><Status value={form.status} /></td>
                    <td className="px-4 py-4 text-center tabular-nums">
                      {hasPermission('contact.view') ? (
                        <Link
                          to={`/admin/contacts/inbox/${form.id}`}
                          className="inline-flex min-w-8 justify-center rounded-lg px-2 py-1 font-semibold text-blue-600 no-underline transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                          aria-label={`View entries for ${title} (${entryCount})`}
                        >
                          {entryCount}
                        </Link>
                      ) : entryCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {hasPermission('contact_form.view') && hasPermission('contact_form.edit') && (
                          <Link
                            to={`/admin/contact-forms/edit/${form.id}`}
                            className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                            aria-label={`Edit ${title}`}
                            title="Edit form"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                        )}
                        {hasPermission('contact_form.delete') && form.status !== 'ARCHIVED' && (
                          <button
                            type="button"
                            className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-500/10"
                            disabled={Boolean(archiving)}
                            onClick={() => archive(form.id)}
                            aria-label={`Archive ${title}`}
                            title="Archive form"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>}
      <div className={entries ? panel + ' overflow-hidden [&>div]:border-t-0' : ''}>
        <Pagination page={page} meta={meta} onChange={setPage} disabled={loading || failed}/>
      </div>
    </div>
  </div>;
}
