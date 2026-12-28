import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { dynamicFormsApi, getCachedDefaultForm, preloadDefaultForm } from '../../api/dynamicForms';
import DynamicField from './DynamicField';
import { emptyValues, errorMessage, fieldErrorMap, safeInternalPath } from './formUtils';

const FormInstance = ({ formId, requireSelection, preview, dark, submitButtonText, redirectPath, onSuccess, usePreloadedDefault = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const canUsePreload = usePreloadedDefault && !formId && !requireSelection;

  const [definition, setDefinition] = useState(() =>
    canUsePreload ? getCachedDefaultForm() : null
  );
  const [values, setValues] = useState(() =>
    definition ? emptyValues(definition.schema.fields) : {}
  );
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState(() => definition ? 'idle' : 'loading');
  const [message, setMessage] = useState('');
  const [reload, setReload] = useState(0);
  const busy = useRef(false);
  const submitController = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (requireSelection && !formId) {
      setPhase('unavailable'); setMessage('Select a published contact form.'); return;
    }

    const controller = new AbortController();
    setErrors({});
    setMessage('');

    const applyDefinition = data => {
      if (controller.signal.aborted) return;
      if (!data?.id || !Array.isArray(data.schema?.fields) || !data.schema.fields.length) {
        setDefinition(null);
        setPhase('unavailable');
        setMessage('This form is currently unavailable.');
        return;
      }

      setDefinition(data);
      setValues(emptyValues(data.schema.fields));
      setPhase('idle');
    };

    const cached = canUsePreload && reload === 0
      ? getCachedDefaultForm()
      : null;

    if (cached) {
      applyDefinition(cached);
    } else {
      setDefinition(null);
      setPhase('loading');

      const request = canUsePreload
        ? preloadDefaultForm(reload > 0)
        : dynamicFormsApi.getPublic(formId, controller.signal).then(result => result.data);

      request.then(applyDefinition).catch(error => {
        if (!controller.signal.aborted) {
          setMessage(errorMessage(error, 'The form could not be loaded.'));
          setPhase('unavailable');
        }
      });
    }

    return () => {
      controller.abort();
      submitController.current?.abort();
    };
  }, [formId, requireSelection, reload, canUsePreload]);

  const submit = async event => {
    event.preventDefault();
    if (preview || !definition || busy.current) return;
    if (!executeRecaptcha) { setPhase('error'); setMessage('Security verification is loading. Please try again shortly.'); return; }
    busy.current = true;
    setPhase('submitting'); setErrors({}); setMessage('');
    const controller = new AbortController();
    submitController.current = controller;
    try {
      const recaptchaToken = await executeRecaptcha('dynamic_contact_form');
      if (!recaptchaToken) throw new Error('Security verification did not return a token.');
      if (controller.signal.aborted) return;
      const response = await dynamicFormsApi.submit(definition.id, {
        formVersion: definition.version,
        ...(safeInternalPath(location.pathname.slice(0, 191)) ? { sourcePage: location.pathname.slice(0, 191) } : {}),
        recaptchaToken,
        payload: Object.fromEntries(definition.schema.fields.map(field => [field.key, (values[field.key] || '').trim()]))
      }, controller.signal);
      if (controller.signal.aborted) return;
      const action = response.data?.successAction;
      setValues(emptyValues(definition.schema.fields));
      setPhase('success');
      setMessage(action?.message || 'Thank you! Your submission has been received.');
      const target = safeInternalPath(redirectPath) ? redirectPath : action?.type === 'redirect' && safeInternalPath(action.redirectUrl) ? action.redirectUrl : null;
      onSuccess?.({ redirecting: Boolean(target) });
      if (target) navigate(target);
    } catch (error) {
      if (controller.signal.aborted) return;
      const fields = fieldErrorMap(error);
      setErrors(fields);
      setMessage(error.response ? errorMessage(error) : error.message || 'Could not submit. Try again.');
      setPhase('error');
      const first = Object.keys(fields)[0];
      if (first) requestAnimationFrame(() => formRef.current?.elements.namedItem(first)?.focus?.());
    } finally {
      busy.current = false;
      if (submitController.current === controller) submitController.current = null;
    }
  };

  if (phase === 'loading') return <div role="status" className={`flex items-center gap-2 py-8 text-sm text-zinc-500 ${usePreloadedDefault ? 'min-h-[180px] justify-center' : ''}`}><Loader2 className="w-5 h-5 animate-spin" /> Loading form…</div>;
  if (!definition) return <div role="alert" className={`border rounded-md p-4 text-sm space-y-3 ${dark ? 'border-zinc-700 text-zinc-200' : 'border-zinc-200 text-zinc-700'}`}>
    <p>{message || 'This form is unavailable.'}</p>
    {(!requireSelection || formId) && <button type="button" onClick={() => setReload(value => value + 1)} className="underline font-medium">Try again</button>}
  </div>;

  const submitting = phase === 'submitting';
  const fields = <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {definition.schema.fields.map(field => <DynamicField key={field.id} field={field} value={values[field.key]} error={errors[field.key]}
      dark={dark} disabled={preview || submitting} onChange={(key, value) => {
        setValues(previous => ({ ...previous, [key]: value }));
        setErrors(previous => ({ ...previous, [key]: undefined }));
        if (phase === 'success') { setPhase('idle'); setMessage(''); }
      }} />)}
  </div>;
  const buttonText = submitButtonText || definition.settings?.submitButton?.text || 'Submit';
  const buttonClass = "w-full min-h-12 px-4 py-3 rounded-md bg-[#ffc300] text-zinc-950 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#eab500] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9a600] active:translate-y-px disabled:opacity-60 transition-colors";
  if (preview) return <div className="space-y-4">{fields}<button type="button" disabled className={buttonClass}>{buttonText}</button><p className="text-xs text-zinc-500">Preview only — submissions are disabled.</p></div>;

  return <form ref={formRef} onSubmit={submit} className="space-y-4" aria-busy={submitting}>
    {message && <div role={phase === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-md border p-3 text-sm ${phase === 'success' ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-red-300 bg-red-50 text-red-800'}`}>
      {phase === 'success' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
      <div>{message}{phase === 'error' && /form (has )?changed|reload/i.test(message) && <button type="button" onClick={() => setReload(value => value + 1)} className="block underline mt-2">Reload form (clears inputs)</button>}</div>
    </div>}
    {fields}
    <button type="submit" disabled={submitting} className={buttonClass}>
      {submitting ? <><Loader2 className="w-4 h-4 animate-spin" />{definition.settings?.submitButton?.processingText || 'Sending...'}</> : <>{buttonText}</>}
    </button>
    <p className={`text-xs leading-relaxed ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>Protected by reCAPTCHA. Google’s <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a> and <a className="underline" href="https://policies.google.com/terms" target="_blank" rel="noreferrer">Terms of Service</a> apply.</p>
  </form>;
};

export default function DynamicFormRenderer({ formId, preview = false, ...props }) {
  const location = useLocation();
  const editor = preview || /^\/(admin|preview)(\/|$)/.test(location.pathname);
  return <FormInstance key={`${formId || 'default'}:${location.pathname}:${editor}`} formId={formId} preview={editor} {...props} />;
}