import React, { useId } from 'react';
import { Loader2, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { usePermission } from '../../hooks/usePermission';
import { statusLabel } from './formUtils';

export const panel = 'border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900';
export const input = 'w-full min-w-0 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60';
export const secondary = 'inline-flex items-center justify-center gap-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';
export const primary = 'inline-flex items-center justify-center gap-2 rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-sm font-semibold text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors';
export const AdminLabel = ({ label, children }) => <label className="block space-y-2 text-sm font-medium text-zinc-700 dark:text-zinc-300"><span>{label}</span>{children}</label>;
export const Loading = () => <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-zinc-500"><Loader2 className="w-5 h-5 animate-spin" />Loading…</div>;
export const Notice = ({ message, success = false }) => message ? <div role={success ? 'status' : 'alert'} className={`flex items-start gap-2 p-3 rounded-md border text-sm ${success ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-red-300 bg-red-50 text-red-800'}`}>{success ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}{message}</div> : null;
export const Status = ({ value }) => <span className={`inline-flex whitespace-nowrap px-2 py-1 rounded text-xs font-medium border ${['PUBLISHED', 'RESOLVED'].includes(value) ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300' : value === 'SPAM' ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300' : 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'}`}>{statusLabel(value)}</span>;

export function ContactAccess({ permissions, children }) {
  const { hasPermission } = usePermission();
  if (!permissions.every(hasPermission)) return <div className={panel + ' p-6'} role="alert"><h1 className="font-semibold">Access denied</h1><p className="mt-2 text-sm text-zinc-500">Your assigned role does not allow this action.</p></div>;
  return children;
}

export function Pagination({ page, meta, onChange, disabled }) {
  const pages = Math.max(1, meta?.totalPages || 1);
  return <div className="flex items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 px-4 py-3 text-xs sm:text-sm text-zinc-500">
    <span className="tabular-nums">{meta?.total ?? 0} total · Page {page} of {pages}</span>
    <div className="flex gap-2">
      <button type="button" aria-label="Previous page" className={secondary} disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft className="w-4 h-4"/></button>
      <button type="button" aria-label="Next page" className={secondary} disabled={disabled || page >= pages} onClick={() => onChange(page + 1)}><ChevronRight className="w-4 h-4"/></button>
    </div>
  </div>;
}

export function EmailRecipients({ value, onChange, pending, setPending, disabled }) {
  const id = useId();
  const add = () => {
    const email = pending.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 191) return;
    if (value.length >= 25 && !value.includes(email)) return;
    onChange([...new Set([...value, email])]); setPending('');
  };
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pending.trim()) && pending.trim().length <= 191;
  return <div className="space-y-2">
    <label htmlFor={id} className="block text-sm font-medium">Notification recipients</label>
    <div className="flex gap-2">
      <input id={id} className={input} type="email" value={pending} disabled={disabled} placeholder="sales@example.com" onChange={e => setPending(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
      <button type="button" disabled={disabled || !valid || value.length >= 25} className={secondary} onClick={add}><Plus className="w-4 h-4"/>Add</button>
    </div>
    {pending && !valid && <p className="text-xs text-red-500">Enter a valid email address.</p>}
    <div className="flex flex-wrap gap-2">{value.map(email => <span className="inline-flex max-w-full items-center gap-2 border border-zinc-200 dark:border-zinc-700 rounded-md px-2 py-1 text-xs" key={email}><span className="break-all">{email}</span><button type="button" disabled={disabled} onClick={() => onChange(value.filter(item => item !== email))} aria-label={`Remove ${email}`}><X className="w-4 h-4"/></button></span>)}</div>
  </div>;
}