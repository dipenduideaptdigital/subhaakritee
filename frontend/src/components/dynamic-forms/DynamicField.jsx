import React, { useId } from 'react';

export default function DynamicField({ field, value = '', onChange, error, disabled = false, dark = false, builderPreview = false }) {
  const id = useId();
  const publicControl = `w-full rounded-md border px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-[#ffc300]/45 disabled:opacity-60 ${dark ? 'bg-zinc-900 text-white placeholder:text-zinc-500' : 'bg-white text-zinc-900 placeholder:text-zinc-400'} ${error ? 'border-red-500' : dark ? 'border-zinc-700' : 'border-zinc-300'}`;
  const control = builderPreview
    ? `w-full min-w-0 rounded-md border px-3 py-2.5 text-sm outline-none bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 disabled:opacity-100 [color-scheme:light] dark:[color-scheme:dark] ${error ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-700'}`
    : publicControl;
  const inputProps = {
    id, name: field.key, value, disabled, required: field.required,
    onChange: event => onChange?.(field.key, event.target.value),
    'aria-invalid': Boolean(error), 'aria-describedby': error ? id + '-error' : undefined,
    className: control
  };
  const textLimits = ['text', 'textarea'].includes(field.type) ? {
    minLength: field.minLength, maxLength: field.maxLength ?? (field.type === 'text' ? 191 : 5000)
  } : { maxLength: field.type === 'email' ? 150 : 20 };

  return <div className={`min-w-0 flex flex-col gap-2 text-left ${field.width === 'full' ? 'sm:col-span-2' : ''}`}>
    <label htmlFor={id} className={`text-sm font-medium ${builderPreview ? 'text-zinc-700 dark:text-zinc-300' : dark ? 'text-zinc-200' : 'text-zinc-700'}`}>
      {field.label}{field.required && <span aria-hidden="true" className="text-red-500"> *</span>}
    </label>
    {field.type === 'select' ? (
      <select {...inputProps}>
        <option value="" disabled={field.required}>{field.placeholder || 'Select an option'}</option>
        {(field.options || []).map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    ) : field.type === 'textarea' ? (
      <textarea {...inputProps} {...textLimits} rows={field.rows || 4} placeholder={field.placeholder} className={control + (builderPreview ? ' resize-none' : ' resize-y')} />
    ) : (
      <input {...inputProps} {...textLimits} type={field.type === 'phone' ? 'tel' : field.type === 'email' ? 'email' : 'text'}
        autoComplete={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : field.key === 'name' ? 'name' : undefined}
        placeholder={field.placeholder} />
    )}
    {error && <span id={id + '-error'} className="text-xs text-red-600 dark:text-red-400">{error}</span>}
  </div>;
}