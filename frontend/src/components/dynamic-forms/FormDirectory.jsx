import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Archive, Edit3, ArrowUpRight, Search, Inbox } from 'lucide-react';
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
  return <div className="space-y-4 pb-10 text-zinc-900 dark:text-zinc-100">
    <header className="flex flex-wrap justify-between items-center gap-4">
      <div><h1 className="text-2xl font-semibold tracking-tight">{entries ? 'Form entries' : 'Contact forms'}</h1><p className="text-sm text-zinc-500 mt-1">{entries ? 'Choose a form to review submissions.' : 'Manage form definitions, status and assignment.'}</p></div>
      <div className="flex gap-2">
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
    <div className={panel}>
      <div className="flex flex-col sm:flex-row gap-3 p-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="relative flex-1 max-w-md"><Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400"/><input aria-label="Search forms" className={input + ' pl-9'} maxLength={100} placeholder="Search forms…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/></div>
        <select aria-label="Form status" className={input + ' sm:w-44'} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select>
      </div>
      {loading ? <Loading/> : failed ? <div className="p-6 text-center"><button className={secondary} onClick={() => setRefresh(value => value + 1)}>Retry</button></div> : !forms.length ? <p className="py-12 text-center text-sm text-zinc-500">No forms found.</p> : entries ?
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">{forms.map(form => <Link key={form.id} to={`/admin/contacts/inbox/${form.id}`} className="border border-zinc-200 dark:border-zinc-700 rounded-lg p-4 hover:border-zinc-400 dark:hover:border-zinc-500 focus-visible:outline-2 focus-visible:outline-blue-500 transition-colors space-y-4">
          <div className="flex justify-between items-start gap-2"><h2 className="font-semibold break-words min-w-0">{form.title || form.name}</h2><Status value={form.status}/></div>
          <p className="font-mono text-xs text-zinc-500 break-all">/{form.slug} · v{form.version}</p>
          <div className="flex justify-between items-end border-t border-zinc-200 dark:border-zinc-800 pt-3"><div><span className="block text-2xl font-semibold tabular-nums">{form._count?.submissions || 0}</span><span className="text-xs text-zinc-500">Entries</span></div><ArrowUpRight className="w-5 h-5 text-zinc-400"/></div>
        </Link>)}</div> :
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-zinc-50 text-left text-xs text-zinc-500 dark:bg-zinc-800/50 dark:text-zinc-400">
              <tr>
                {['Form', 'Status', 'Version', 'Entries'].map(label => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}
                <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {forms.map(form => {
                const title = form.title || form.name;
                const entryCount = form._count?.submissions ?? 0;

                return (
                  <tr key={form.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-3">
                      <p className="font-medium">{title}</p>
                      <p className="break-all font-mono text-xs text-zinc-500">/{form.slug}</p>
                    </td>
                    <td className="px-4 py-3"><Status value={form.status} /></td>
                    <td className="px-4 py-3 tabular-nums">v{form.version}</td>
                    <td className="px-4 py-3 tabular-nums">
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
      <Pagination page={page} meta={meta} onChange={setPage} disabled={loading || failed}/>
    </div>
  </div>;
}
