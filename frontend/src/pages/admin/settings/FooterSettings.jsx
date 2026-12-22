import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2, Save } from 'lucide-react';
import apiClient from '../../../api/client';
import FooterCustomization from '../../../components/admin/FooterCustomization';
import { usePermission } from '../../../hooks/usePermission';

const footerEndpoints = {
  normal: '/cms/section/homepage_footer',
  landing: '/cms/section/landing_footer',
};

const defaultFooterData = {
  description: "We transform your vision into beautifully crafted spaces.",
  address: "Office: AG 40 , Sector II, Salt Lake City,\nKolkata: 700091",
  phone: "+91 9831-637-409",
  phone2: "",
  email: "Subhaakritee@Hotmail.Com",
  email2: "",
  instagram: "https://www.instagram.com/subhaakritee_design",
  twitter: "https://x.com/subhaakrite",
  facebook: "https://www.facebook.com/subhaakritee",
  linkedin: "https://www.linkedin.com/company/subhaakritee",
  copyrightText: "Copyright Subhaakritee - All Rights Reserved.",
  linksTitle1: "Support",
  linksTitle2: "Company",
  links1: [
    { label: "Our Project", url: "/projects" },
    { label: "Partners", url: "/partners" },
    { label: "Partners Program", url: "/partners-program" },
    { label: "Affiliate Program", url: "/affiliate-program" },
    { label: "Support Center", url: "/support" }
  ],
  links2: [
    { label: "About Us", url: "/about" },
    { label: "Services", url: "/services" },
    { label: "Careers", url: "/careers" },
    { label: "Our Team", url: "/team" },
    { label: "Blog", url: "/blog" },
    { label: "Contact Us", url: "/contact" }
  ]
};

const FooterSettingsForm = () => {
  const [scope, setScope] = useState('normal');
  const footerEndpoint = footerEndpoints[scope];
  const footerLabel = scope === 'landing' ? 'Landing Footer' : 'Normal Footer';
  const [footerData, setFooterData] = useState(null);
  const [savedFooterData, setSavedFooterData] = useState(null);
  const dirty = footerData !== null && JSON.stringify(footerData) !== JSON.stringify(savedFooterData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    const loadFooter = async () => {
      try {
        const { data } = await apiClient.get(footerEndpoint);
        if (active) {
          const content = data.data?.content;
          const initialData = {
            ...(content && Object.keys(content).length > 0 ? content : defaultFooterData),
            linksTitle1: content?.linksTitle1 || defaultFooterData.linksTitle1,
            linksTitle2: content?.linksTitle2 || defaultFooterData.linksTitle2,
            links1: content?.links1 ?? defaultFooterData.links1,
            links2: content?.links2 ?? defaultFooterData.links2,
          };
          setFooterData(initialData);
          setSavedFooterData(initialData);
        }
      } catch (error) {
        if (active) {
          setErrorMsg(error.response?.data?.message || 'Failed to load footer settings. Please refresh.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadFooter();
    return () => {
      active = false;
    };
  }, [footerEndpoint]);

  const handleScopeChange = (nextScope) => {
    if (nextScope === scope || saving || loading) return;
    if (dirty && !window.confirm('Discard unsaved changes to this footer?')) return;

    setFooterData(null);
    setSavedFooterData(null);
    setLoading(true);
    setErrorMsg('');
    setSuccess(false);
    setScope(nextScope);
  };

  const handleFooterInputChange = (e) => {
    const { name, value } = e.target;
    setFooterData(prev => ({ ...prev, [name]: value }));
  };

  const handleFooterLinkChange = (columnKey, index, field, value) => {
    setFooterData(prev => {
      const updatedLinks = [...prev[columnKey]];
      updatedLinks[index] = { ...updatedLinks[index], [field]: value };
      return { ...prev, [columnKey]: updatedLinks };
    });
  };

  const handleFooterAddLink = (columnKey) => {
    setFooterData(prev => {
      const updatedLinks = [...(prev[columnKey] || [])];
      updatedLinks.push({ label: 'New Link', url: '#' });
      return { ...prev, [columnKey]: updatedLinks };
    });
  };

  const handleFooterDeleteLink = (columnKey, index) => {
    setFooterData(prev => {
      const updatedLinks = prev[columnKey].filter((_, i) => i !== index);
      return { ...prev, [columnKey]: updatedLinks };
    });
  };

  const handleFooterMoveLink = (columnKey, index, nextIndex) => {
    setFooterData(prev => {
      const links = prev[columnKey];
      if (index === nextIndex || index < 0 || index >= links.length || nextIndex < 0 || nextIndex >= links.length) return prev;

      const updatedLinks = [...links];
      const [movedLink] = updatedLinks.splice(index, 1);
      updatedLinks.splice(nextIndex, 0, movedLink);
      return { ...prev, [columnKey]: updatedLinks };
    });
  };

  const handleSwapColumns = () => {
    setFooterData(prev => ({ ...prev, reverseLinkColumns: !prev.reverseLinkColumns }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!footerData || saving || loading) return;

    setSaving(true);
    setErrorMsg('');
    setSuccess(false);

    try {
      await apiClient.put(footerEndpoint, { content: footerData });
      setSavedFooterData(footerData);
      setSuccess(true);
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to save footer settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Footer Settings</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Edit contact details, links and copyright text independently for each footer.
          </p>
        </div>
        <button
          type="submit"
          disabled={!footerData || saving || loading}
          className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 transition-colors px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-70"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : `Save ${footerLabel}`}
        </button>
      </div>

      <div className="space-y-3">
        <div role="group" aria-label="Choose footer to edit" className="inline-flex w-full sm:w-auto border border-zinc-200 dark:border-zinc-700 rounded-md p-1 gap-1 bg-zinc-50 dark:bg-zinc-950">
          {[
            { value: 'normal', label: 'Normal Footer' },
            { value: 'landing', label: 'Landing Footer' },
          ].map(option => (
            <button
              key={option.value}
              type="button"
              disabled={saving || loading}
              aria-pressed={scope === option.value}
              onClick={() => handleScopeChange(option.value)}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 ${scope === option.value
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {scope === 'landing'
            ? 'Changes apply only to CMS landing pages.'
            : 'Changes apply only to normal website pages.'}
          {dirty && <span className="ml-2 text-amber-700 dark:text-amber-400">Unsaved changes</span>}
        </p>
      </div>

      {loading && <p role="status" className="text-sm">Loading {footerLabel}...</p>}
      {errorMsg && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{errorMsg}</p>}
      {success && !dirty && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">{footerLabel} settings saved.</p>}

      {footerData && (
        <FooterCustomization
          key={scope}
          footerData={footerData}
          onChange={handleFooterInputChange}
          onLinkChange={handleFooterLinkChange}
          onAddLink={handleFooterAddLink}
          onDeleteLink={handleFooterDeleteLink}
          onMoveLink={handleFooterMoveLink}
          onSwapColumns={handleSwapColumns}
        />
      )}
    </form>
  );
};

const FooterSettings = () => {
  const { hasPermission } = usePermission();
  return hasPermission('page.edit') ? <FooterSettingsForm /> : <Navigate to="/admin/settings" replace />;
};

export default FooterSettings;
