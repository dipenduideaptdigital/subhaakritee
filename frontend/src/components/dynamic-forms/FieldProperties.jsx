import React, { useState } from 'react';
import { AdminLabel, panel, input, EmailRecipients } from './AdminUi';

export function FieldProperties({ field, onChange, disabled }) {
  const [optionText, setOptionText] = useState((field.options || []).join('\n'));
  const text = field.type === 'text' || field.type === 'textarea';
  const numeric = (key, value) => onChange(key, value === '' ? undefined : Number(value));
  return <div className={panel + ' p-4 space-y-4'}>
    <h2 className="font-semibold">Field properties</h2>
    <AdminLabel label="Label"><input className={input} value={field.label} maxLength={150} disabled={disabled} onChange={e => onChange('label', e.target.value)} /></AdminLabel>
    <AdminLabel label="Data key"><input className={input + ' font-mono'} value={field.key} maxLength={64} disabled={disabled} onChange={e => onChange('key', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))} /></AdminLabel>
    <p className="text-xs text-zinc-500">Keep data keys stable after publishing to preserve reporting.</p>
    <AdminLabel label="Placeholder"><input className={input} value={field.placeholder || ''} maxLength={200} disabled={disabled} onChange={e => onChange('placeholder', e.target.value)} /></AdminLabel>
    <AdminLabel label="Width"><select className={input} value={field.width} disabled={disabled} onChange={e => onChange('width', e.target.value)}><option value="half">Half</option><option value="full">Full</option></select></AdminLabel>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={field.required} disabled={disabled} onChange={e => onChange('required', e.target.checked)} /> Required field</label>
    {text && <div className="grid grid-cols-2 gap-3">
      <AdminLabel label="Min length"><input type="number" min="0" max="5000" className={input} value={field.minLength ?? ''} disabled={disabled} onChange={e => numeric('minLength', e.target.value)}/></AdminLabel>
      <AdminLabel label="Max length"><input type="number" min="1" max="5000" className={input} value={field.maxLength ?? ''} disabled={disabled} onChange={e => numeric('maxLength', e.target.value)}/></AdminLabel>
    </div>}
    {field.type === 'textarea' && <AdminLabel label="Rows"><input type="number" min="2" max="12" className={input} value={field.rows ?? ''} disabled={disabled} onChange={e => numeric('rows', e.target.value)}/></AdminLabel>}
    {field.type === 'select' && <AdminLabel label="Options (one per line)"><textarea rows={5} className={input} value={optionText} disabled={disabled} onChange={e => { setOptionText(e.target.value); onChange('options', e.target.value.split('\n').map(item => item.trim()).filter(Boolean)); }}/></AdminLabel>}
  </div>;
}
export function FormProperties({ form, update, pending, setPending, disabled }) {
  const settings = form.settings;
  const updateSetting = (group, prop, value) => update('settings', { ...settings, [group]: { ...settings[group], [prop]: value } });
  return <div className={panel + ' p-4 space-y-4'}>
    <h2 className="font-semibold">Form settings</h2>
    <AdminLabel label="Description"><textarea rows={2} maxLength={2000} className={input} value={form.description} disabled={disabled} onChange={e => update('description', e.target.value)}/></AdminLabel>
    <AdminLabel label="Submit button"><input maxLength={80} className={input} value={settings.submitButton.text} disabled={disabled} onChange={e => updateSetting('submitButton', 'text', e.target.value)}/></AdminLabel>
    <AdminLabel label="Processing text"><input maxLength={80} className={input} value={settings.submitButton.processingText} disabled={disabled} onChange={e => updateSetting('submitButton', 'processingText', e.target.value)}/></AdminLabel>
    <AdminLabel label="After submission"><select className={input} value={settings.successAction.type} disabled={disabled} onChange={e => updateSetting('successAction', 'type', e.target.value)}><option value="message">Show message</option><option value="redirect">Redirect</option></select></AdminLabel>
    <AdminLabel label="Success message"><textarea maxLength={500} rows={3} className={input} value={settings.successAction.message} disabled={disabled} onChange={e => updateSetting('successAction', 'message', e.target.value)}/></AdminLabel>
    {settings.successAction.type === 'redirect' && <AdminLabel label="Internal redirect path"><input maxLength={500} className={input} placeholder="/thank-you" value={settings.successAction.redirectUrl || ''} disabled={disabled} onChange={e => updateSetting('successAction', 'redirectUrl', e.target.value)}/></AdminLabel>}
    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800"><EmailRecipients value={form.notifyEmails} onChange={emails => update('notifyEmails', emails)} pending={pending} setPending={setPending} disabled={disabled}/><p className="text-xs text-zinc-500 mt-2">These recipients override the global Lead Routing list. Leave empty to use the global defaults.</p></div>
  </div>;
}