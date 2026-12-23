import React, { useEffect, useRef, useState } from 'react';
import { Save } from 'lucide-react';
import { dynamicFormsApi } from '../../../api/dynamicForms';
import PublishedFormSelect from '../../../components/dynamic-forms/PublishedFormSelect';
import { EmailRecipients, panel, primary, secondary, Loading, Notice } from '../../../components/dynamic-forms/AdminUi';
import { errorMessage } from '../../../components/dynamic-forms/formUtils';

export default function ContactRoutingSettings() {
  const [routing, setRouting] = useState(null);
  const [pending, setPending] = useState('');
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setNotice(null); setRouting(null);
    dynamicFormsApi.getRouting(controller.signal).then(res => {
      if (!controller.signal.aborted) setRouting({ notifyEmails: res.data?.notifyEmails || [], defaultFormId: res.data?.defaultFormId || null });
    }).catch(error => {
      if (!controller.signal.aborted) setNotice({ text: errorMessage(error, 'Unable to load routing settings.') });
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);
  const save = async event => {
    event.preventDefault();
    if (!routing || busy.current) return;
    if (pending.trim()) { setNotice({ text: 'Click Add before saving.' }); return; }
    busy.current = true; setSaving(true);
    try {
      const response = await dynamicFormsApi.saveRouting(routing);
      setRouting(response.data); setNotice({ text: 'Lead routing saved.', success: true });
    } catch (err) { setNotice({ text: errorMessage(err, 'Could not save routing.') }); }
    finally { busy.current = false; setSaving(false); }
  };
  if (loading) return <Loading/>;
  if (!routing) return <div className="space-y-3"><Notice message={notice?.text}/><button type="button" className={secondary} onClick={() => setRetry(value => value + 1)}>Retry</button></div>;
  return <form onSubmit={save} className="space-y-4 max-w-3xl pb-10 text-zinc-900 dark:text-zinc-100">
    <div className="flex items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold tracking-tight">Lead routing</h1><p className="text-sm text-zinc-500 mt-1">Set fallback recipients and the default consultation form.</p></div><button type="submit" disabled={saving} className={primary}><Save className="w-4 h-4"/>{saving ? 'Saving…' : 'Save'}</button></div>
    <Notice message={notice?.text} success={notice?.success}/>
    <div className={panel + ' p-4 space-y-4'}><PublishedFormSelect value={routing.defaultFormId} allowDefault label="Default consultation form" disabled={saving} onChange={id => setRouting(prev => ({ ...prev, defaultFormId: id || null }))}/>
      <p className="text-xs text-zinc-500">An empty selection uses the existing main-contact form. Explicit page assignments always take precedence.</p>
    </div>
    <div className={panel + ' p-4 space-y-4'}><EmailRecipients value={routing.notifyEmails} onChange={emails => setRouting(prev => ({ ...prev, notifyEmails: emails }))} pending={pending} setPending={setPending} disabled={saving}/>
      <p className="text-xs text-zinc-500">Used only when a form has no specific recipients. If both lists are empty, no notification email is sent.</p>
    </div>
  </form>;
}