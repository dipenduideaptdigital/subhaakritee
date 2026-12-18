import React, { useEffect, useState } from 'react';
import { FolderOpen, Loader2, Save } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import apiClient from '../../../api/client';
import HeaderMenuEditor from '../../../components/admin/HeaderMenuEditor';
import MediaPickerModal from '../../../components/admin/MediaPickerModal';
import { defaultHeaderLogo, defaultHeaderSettings, headerSettingsEndpoint, mergeHeaderSettings } from '../../../config/headerSettings';
import { usePermission } from '../../../hooks/usePermission';
import { resolveAssetUrl } from '../../../utils/assetResolver';

const inputClass = 'mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-zinc-700 dark:bg-zinc-950';
const cardClass = 'space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-6';
const textFields = [
  { name: 'phoneLabel', label: 'Phone label' },
  { name: 'phoneNumber', label: 'Phone number', type: 'tel', maxLength: 32, optional: true },
  { name: 'mainCtaLabel', label: 'Website button text' },
  { name: 'mobileMenuLabel', label: 'Mobile menu title' },
];

const HeaderSettingsForm = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [isMediaOpen, setIsMediaOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    apiClient.get(headerSettingsEndpoint, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setSettings(mergeHeaderSettings(data.data?.content));
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setMessage({ error: true, text: error.response?.data?.message || 'Could not load header settings. Refresh to try again.' });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const changeField = (name, value) => {
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const changeMenuLabel = (id, label) => {
    setSettings(prev => ({
      ...prev,
      mainMenu: prev.mainMenu.map(item => item.id === id ? { ...item, label } : item),
    }));
  };

  const moveMenuItem = (id, targetId) => {
    setSettings(prev => {
      const menu = [...prev.mainMenu];
      const from = menu.findIndex(item => item.id === id);
      const to = menu.findIndex(item => item.id === targetId);
      if (from < 0 || to < 0 || from === to) return prev;

      const [item] = menu.splice(from, 1);
      menu.splice(to, 0, item);
      return { ...prev, mainMenu: menu };
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!settings || saving) return;

    setSaving(true);
    setMessage(null);
    try {
      const { data } = await apiClient.put(headerSettingsEndpoint, { content: settings });
      setSettings(mergeHeaderSettings(data.data?.content ?? settings));
      setMessage({ text: 'Header settings saved.' });
    } catch (error) {
      setMessage({ error: true, text: error.response?.data?.message || 'Could not save header settings. Try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Header Settings</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Edit the main website header logo, phone number, button text and menu order.
            </p>
          </div>
          <button
            type="submit"
            disabled={!settings || saving}
            className="flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        {loading && <p role="status" className="text-sm">Loading header settings...</p>}
        {message && (
          <p role={message.error ? 'alert' : 'status'} className={message.error ? 'text-sm text-red-700 dark:text-red-400' : 'text-sm text-emerald-700 dark:text-emerald-400'}>
            {message.text}
          </p>
        )}
        {settings && (
          <fieldset disabled={saving} className="min-w-0 space-y-6">
            <section className={cardClass}>
              <h2 className="text-lg font-semibold">Logo</h2>
              <div className="flex min-h-24 items-center justify-center rounded-xl bg-zinc-900 p-4 dark:bg-zinc-950">
                <img
                  src={resolveAssetUrl(settings.logoImage, defaultHeaderLogo)}
                  alt={settings.logoAlt}
                  className="h-14 max-w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => setIsMediaOpen(true)} className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
                  <FolderOpen className="h-4 w-4" /> Choose logo
                </button>
                {settings.logoImage && (
                  <button type="button" onClick={() => changeField('logoImage', '')} className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    Use default logo
                  </button>
                )}
              </div>
              <label className="block text-sm font-medium">
                Logo alt text
                <input required maxLength={100} value={settings.logoAlt} onChange={event => changeField('logoAlt', event.target.value)} className={inputClass} />
              </label>
            </section>

            <section className={cardClass}>
              <h2 className="text-lg font-semibold">Contact and button text</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {textFields.map(({ name, label, type = 'text', maxLength = 50, optional = false }) => (
                  <label key={name} className="text-sm font-medium">
                    {label}
                    <input
                      type={type}
                      required={!optional}
                      maxLength={maxLength}
                      value={settings[name]}
                      onChange={event => changeField(name, event.target.value)}
                      className={inputClass}
                    />
                  </label>
                ))}
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Leave the phone number blank to hide it from the website header.</p>
            </section>

            <section className={cardClass}>
              <h2 className="text-lg font-semibold">Navigation</h2>
              <HeaderMenuEditor
                title="Website menu"
                items={settings.mainMenu}
                defaultItems={defaultHeaderSettings.mainMenu}
                onLabelChange={changeMenuLabel}
                onMove={moveMenuItem}
              />
            </section>
          </fieldset>
        )}
      </form>

      <MediaPickerModal isOpen={isMediaOpen} onClose={() => setIsMediaOpen(false)} onSelect={url => changeField('logoImage', url)} />
    </>
  );
};

const HeaderSettings = () => {
  const { hasPermission } = usePermission();
  return hasPermission('settings.manage') ? <HeaderSettingsForm /> : <Navigate to="/admin/settings" replace />;
};

export default HeaderSettings;
