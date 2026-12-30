import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, Save, Type, Mail, Phone, AlignLeft, List } from 'lucide-react';
import { dynamicFormsApi } from '../../../api/dynamicForms';
import { usePermission } from '../../../hooks/usePermission';
import BuilderCanvas from '../../../components/dynamic-forms/BuilderCanvas';
import DynamicField from '../../../components/dynamic-forms/DynamicField';
import { FieldProperties, FormProperties } from '../../../components/dynamic-forms/FieldProperties';
import { blankForm, editorForm, errorMessage, FIELD_TYPES, makeField, duplicateField, validateForm, savePayload } from '../../../components/dynamic-forms/formUtils';
import { panel, secondary, Loading, Notice, Status } from '../../../components/dynamic-forms/AdminUi';

const FIELD_ICONS = { text: Type, email: Mail, phone: Phone, textarea: AlignLeft, select: List };

export default function ContactFormEditor() {
  const { id } = useParams();
  return <FormEditor key={id || 'create'} id={id} />;
}
function FormEditor({ id }) {
  const navigate = useNavigate();
  const { hasPermission } = usePermission();
  const [form, setForm] = useState(blankForm);
  const [original, setOriginal] = useState(() => JSON.stringify(blankForm()));
  const [selected, setSelected] = useState(null);
  const [pending, setPending] = useState('');
  const [loading, setLoading] = useState(Boolean(id));
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(false);
  const [notice, setNotice] = useState(null);
  const [preview, setPreview] = useState(false);
  const [retry, setRetry] = useState(0);
  const busy = useRef(false);
  const dirty = JSON.stringify(form) !== original || Boolean(pending.trim());
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setLoading(true); setLoadFailed(false);
    dynamicFormsApi.get(id, controller.signal).then(response => {
      if (controller.signal.aborted) return;
      const next = editorForm(response.data);
      setForm(next); setOriginal(JSON.stringify(next)); setSelected(null); setPending(''); setNotice(null);
    }).catch(error => {
      if (!controller.signal.aborted) { setLoadFailed(true); setNotice({ text: errorMessage(error, 'Could not load form.') }); }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, retry]);
  useEffect(() => {
    if (!dirty) return;
    const handler = event => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const fields = form.schema.fields;
  const setFields = next => setForm(prev => ({ ...prev, schema: { ...prev.schema, fields: next } }));
  const add = type => {
    if (fields.length >= 40) return;
    const field = makeField(type, fields);
    setFields([...fields, field]); setSelected(field.id); setPreview(false);
  };
  const remove = fieldId => {
    setFields(fields.filter(field => field.id !== fieldId));
    if (selected === fieldId) setSelected(null);
  };
  const duplicate = fieldId => {
    if (fields.length >= 40) return;
    const index = fields.findIndex(field => field.id === fieldId);
    if (index < 0) return;
    const field = duplicateField(fields[index], fields);
    setFields([...fields.slice(0, index + 1), field, ...fields.slice(index + 1)]); setSelected(field.id);
  };
  const active = fields.find(field => field.id === selected);
  const disabled = saving || created;
  const save = async status => {
    if (busy.current || loadFailed || loading || created) return;
    if (pending.trim()) { setNotice({ text: 'Click Add to save the pending email first.' }); return; }
    const validation = validateForm(form, status);
    if (validation) { setNotice({ text: validation }); return; }
    if (form.status === 'PUBLISHED' && status !== 'PUBLISHED' && !window.confirm('This will unpublish the form from every assigned page. Continue?')) return;
    busy.current = true; setSaving(true); setNotice(null);
    try {
      const payload = savePayload(form, status);
      const response = await (id ? dynamicFormsApi.update(id, payload) : dynamicFormsApi.create(payload));
      const next = editorForm(response.data);
      setForm(next); setOriginal(JSON.stringify(next));
      setNotice({ text: status === 'PUBLISHED' ? 'Form published.' : 'Form saved.', success: true });
      if (!id) {
        if (hasPermission('contact_form.view') && hasPermission('contact_form.edit')) navigate(`/admin/contact-forms/edit/${response.data.id}`, { replace: true });
        else setCreated(true);
      }
    } catch (error) { setNotice({ text: errorMessage(error, 'Unable to save form.') }); }
    finally { busy.current = false; setSaving(false); }
  };
  if (loading) return <Loading />;
  if (loadFailed) return <div className="space-y-3"><Notice message={notice?.text}/><button className={secondary} onClick={() => setRetry(value => value + 1)}>Retry</button></div>;
  return <div className="space-y-3 pb-8 text-zinc-900 dark:text-zinc-100">
    <header className={panel + ' flex flex-wrap items-center justify-between gap-4 px-4 py-3'}>
      <div className="flex w-full min-w-0 items-start gap-3 sm:w-auto sm:min-w-[240px] sm:flex-1">
        {hasPermission('contact_form.view') && <Link className={secondary + ' shrink-0 mt-1'} to="/admin/contact-forms" aria-label="Back to forms" onClick={e => { if (dirty && !window.confirm('Discard unsaved changes?')) e.preventDefault(); }}><ArrowLeft className="w-4 h-4"/></Link>}
        <div className="min-w-0 flex-1 max-w-lg">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{id ? 'Edit form' : 'Create form'}</h1>
            <Status value={form.status}/>
            <span className="text-xs text-zinc-500 tabular-nums">Version {form.schema.version}</span>
          </div>
          <input aria-label="Form title" maxLength={100} className="mt-1 w-full min-w-0 rounded-md bg-transparent px-1 py-1 text-lg font-semibold tracking-tight text-zinc-900 outline-none hover:bg-zinc-50 focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60 dark:text-zinc-100 dark:hover:bg-zinc-800/50" value={form.title} disabled={disabled} onChange={e => update('title', e.target.value)} placeholder="Untitled form"/>
          <label className="mt-1 flex min-w-0 items-center gap-2 px-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="shrink-0">Slug /</span>
            <input aria-label="Slug" maxLength={100} className="w-full min-w-0 max-w-64 border-b border-dashed border-zinc-300 bg-transparent px-1 py-0.5 font-mono text-xs text-zinc-700 outline-none focus:border-blue-500 disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-300" value={form.slug} placeholder="Auto-generated if empty" disabled={disabled} onChange={e => update('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}/>
          </label>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={secondary} onClick={() => setPreview(value => !value)}><Eye className="w-4 h-4"/>{preview ? 'Back to builder' : 'Preview'}</button>
        <button type="button" disabled={disabled} onClick={() => save('DRAFT')} className={secondary}><Save className="w-4 h-4"/>{saving ? 'Saving…' : 'Save draft'}</button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => save('PUBLISHED')}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving…' : form.status === 'PUBLISHED' ? 'Save changes' : 'Publish'}
        </button>
      </div>
    </header>
    <Notice message={notice?.text} success={notice?.success}/>
    {preview ? <div className={panel + ' max-w-2xl mx-auto p-6 space-y-4'}>
      <h2 className="text-lg font-semibold">{form.title || 'Untitled form'}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fields.map(field => <DynamicField key={field.id} field={field} disabled />)}</div>
      <button disabled type="button" className="w-full rounded-md bg-[#ffc300] text-zinc-950 py-3 font-semibold opacity-70">{form.settings.submitButton.text || 'Submit'}</button>
      <p className="text-xs text-zinc-500">Preview only — no submissions are sent.</p>
    </div> : <div className={panel + ' grid min-w-0 grid-cols-1 overflow-hidden xl:h-[calc(100dvh_-_260px)] xl:min-h-[460px] xl:grid-cols-[190px_minmax(0,1fr)_300px]'}>
      <aside className="min-w-0 border-b border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 xl:min-h-0 xl:overflow-y-auto xl:border-b-0 xl:border-r">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">Standard fields</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
          {FIELD_TYPES.map(([type, label]) => {
            const Icon = FIELD_ICONS[type] || Type;
            return (
              <button type="button" key={type} disabled={disabled || fields.length >= 40} onClick={() => add(type)} className="inline-flex min-w-0 items-center justify-start gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition-colors hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-blue-500">
                <Icon className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true"/>
                <span className="min-w-0 break-words">{label}</span>
              </button>
            );
          })}
        </div>
      </aside>
      <div className="min-w-0 bg-zinc-50 p-4 dark:bg-zinc-950 xl:min-h-0 xl:overflow-y-auto">
        <BuilderCanvas fields={fields} selected={selected} onSelect={setSelected} onRemove={remove} onDuplicate={duplicate} onReorder={setFields} disabled={disabled}/>
      </div>
      <aside className="min-w-0 border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 xl:min-h-0 xl:overflow-y-auto xl:border-l xl:border-t-0" aria-label="Form and field options">
        {active ? <FieldProperties key={active.id} field={active} disabled={disabled} onClose={() => setSelected(null)} onChange={(key, value) => setFields(fields.map(field => field.id === active.id ? { ...field, [key]: value } : field))}/> : <FormProperties form={form} update={update} pending={pending} setPending={setPending} disabled={disabled}/>}
      </aside>
    </div>}
  </div>;
}
