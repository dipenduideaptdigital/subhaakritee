import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Eye, Save } from 'lucide-react';
import { dynamicFormsApi } from '../../../api/dynamicForms';
import { usePermission } from '../../../hooks/usePermission';
import BuilderCanvas from '../../../components/dynamic-forms/BuilderCanvas';
import DynamicField from '../../../components/dynamic-forms/DynamicField';
import { FieldProperties, FormProperties } from '../../../components/dynamic-forms/FieldProperties';
import { blankForm, editorForm, errorMessage, FIELD_TYPES, makeField, duplicateField, validateForm, savePayload } from '../../../components/dynamic-forms/formUtils';
import { panel, input, secondary, Loading, Notice, Status, AdminLabel } from '../../../components/dynamic-forms/AdminUi';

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
  return <div className="space-y-4 text-zinc-900 dark:text-zinc-100 pb-12">
    <header className={panel + ' p-4 flex flex-wrap items-center gap-4 justify-between'}>
      <div className="flex items-center gap-3 min-w-0">
        {hasPermission('contact_form.view') && <Link className={secondary} to="/admin/contact-forms" aria-label="Back to forms" onClick={e => { if (dirty && !window.confirm('Discard unsaved changes?')) e.preventDefault(); }}><ArrowLeft className="w-4 h-4"/></Link>}
        <div><h1 className="text-xl font-semibold tracking-tight">{id ? 'Edit form' : 'Create form'}</h1><div className="flex gap-2 items-center mt-1"><Status value={form.status}/><span className="text-xs text-zinc-500 tabular-nums">Version {form.schema.version}</span></div></div>
      </div>
      <div className="flex flex-wrap gap-2">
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
    <div className={panel + ' p-4 grid sm:grid-cols-2 gap-4'}>
      <AdminLabel label="Form title"><input maxLength={100} className={input} value={form.title} disabled={disabled} onChange={e => update('title', e.target.value)}/></AdminLabel>
      <AdminLabel label="Slug"><input maxLength={100} className={input + ' font-mono'} value={form.slug} placeholder="Auto-generated if empty" disabled={disabled} onChange={e => update('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}/></AdminLabel>
    </div>
    {preview ? <div className={panel + ' max-w-2xl mx-auto p-6 space-y-4'}>
      <h2 className="text-lg font-semibold">{form.title || 'Untitled form'}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fields.map(field => <DynamicField key={field.id} field={field} disabled />)}</div>
      <button disabled type="button" className="w-full rounded-md bg-[#ffc300] text-zinc-950 py-3 font-semibold opacity-70">{form.settings.submitButton.text || 'Submit'}</button>
      <p className="text-xs text-zinc-500">Preview only — no submissions are sent.</p>
    </div> : <div className="grid grid-cols-1 xl:grid-cols-[180px_minmax(0,1fr)_300px] items-start gap-4">
      <aside className={panel + ' p-4 space-y-3'}>
        <h2 className="font-semibold text-sm">Add field</h2>
        <div className="grid grid-cols-2 xl:grid-cols-1 gap-2">{FIELD_TYPES.map(([type, label]) => <button type="button" key={type} disabled={disabled || fields.length >= 40} onClick={() => add(type)} className={secondary + ' justify-start text-left'}><Plus className="w-4 h-4 shrink-0"/>{label}</button>)}</div>
      </aside>
      <BuilderCanvas fields={fields} selected={selected} onSelect={setSelected} onRemove={remove} onDuplicate={duplicate} onReorder={setFields} disabled={disabled}/>
      {active ? <FieldProperties key={active.id} field={active} disabled={disabled} onChange={(key, value) => setFields(fields.map(field => field.id === active.id ? { ...field, [key]: value } : field))}/> : <FormProperties form={form} update={update} pending={pending} setPending={setPending} disabled={disabled}/>}
    </div>}
  </div>;
}