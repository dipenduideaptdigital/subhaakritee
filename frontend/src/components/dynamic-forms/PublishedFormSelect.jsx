import React, { useEffect, useId, useState } from 'react';
import { dynamicFormsApi } from '../../api/dynamicForms';
import { errorMessage } from './formUtils';

export default function PublishedFormSelect({ value, onChange, allowDefault = false, label = 'Published form', disabled = false }) {
  const id = useId();
  const [forms, setForms] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    dynamicFormsApi.published(controller.signal).then(result => {
      if (!controller.signal.aborted) { setForms(result.data || []); setState('ready'); }
    }).catch(err => {
      if (!controller.signal.aborted) { setError(errorMessage(err, 'Could not load published forms.')); setState('error'); }
    });
    return () => controller.abort();
  }, [retry]);
  const missing = value && !forms.some(form => form.id === value);
  return <div className="space-y-2 text-sm text-zinc-700 dark:text-zinc-200">
    <label htmlFor={id} className="block font-medium">{label}</label>
    <select id={id} value={value || ''} disabled={disabled || state !== 'ready'} onChange={event => onChange(event.target.value)}
      className="w-full min-w-0 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30">
      <option value="" disabled={!allowDefault}>{state === 'loading' ? 'Loading forms…' : allowDefault ? 'Use default form' : 'Select a published form'}</option>
      {missing && <option value={value}>{state === 'ready' ? 'Selected form is unavailable' : 'Current selection'}</option>}
      {forms.map(form => <option value={form.id} key={form.id}>{form.title || form.name} (/{form.slug})</option>)}
    </select>
    {state === 'error' && <p role="alert" className="text-red-500 text-xs">{error} <button type="button" className="underline" onClick={() => setRetry(value => value + 1)}>Retry</button></p>}
    {state === 'ready' && missing && <p className="text-xs text-amber-600">This reference is preserved. Select a published form to replace it.</p>}
    {state === 'ready' && !forms.length && <p className="text-xs text-zinc-500">No published forms. Publish a form first.</p>}
  </div>;
}