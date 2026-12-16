import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2, Save } from 'lucide-react';
import apiClient from '../../../api/client';
import FooterCustomization from '../../../components/admin/FooterCustomization';
import { usePermission } from '../../../hooks/usePermission';

const footerEndpoint = '/cms/section/homepage_footer';

const defaultFooterData = {
  description: "We transform your vision into beautifully crafted spaces.",
  address: "Office: AG 40 , Sector II, Salt Lake City,\nKolkata: 700091",
  phone: "+91 9831-637-409",
  phone2: "",
  email: "Subhaakritee@Hotmail.Com",
  email2: "",
  instagram: "#",
  twitter: "#",
  facebook: "#",
  linkedin: "#",
  copyrightText: "Copyright Subhaakritee - All Rights Reserved.",
  linksTitle1: "Support",
  linksTitle2: "Company",
  links1: [
    { label: "Our Project", url: "/projects" },
    { label: "Partners", url: "/partners" },
    { label: "Partners Program", url: "/partners-program" },
    { label: "Affiliate Program", url: "/affiliate-program" },
    { label: "Terms & Conditions", url: "/terms" },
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
  const [footerData, setFooterData] = useState(null);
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
          setFooterData({
            ...(content && Object.keys(content).length > 0 ? content : defaultFooterData),
            linksTitle1: content?.linksTitle1 || defaultFooterData.linksTitle1,
            linksTitle2: content?.linksTitle2 || defaultFooterData.linksTitle2,
            links1: content?.links1 ?? defaultFooterData.links1,
            links2: content?.links2 ?? defaultFooterData.links2,
          });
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
  }, []);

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
    if (!footerData || saving) return;

    setSaving(true);
    setErrorMsg('');
    setSuccess(false);

    try {
      await apiClient.put(footerEndpoint, { content: footerData });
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
            Manage contact details, social links, navigation, and copyright text for the public footer.
          </p>
        </div>
        <button
          type="submit"
          disabled={!footerData || saving}
          className="flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      {loading && <p role="status" className="text-sm">Loading footer settings...</p>}
      {errorMsg && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{errorMsg}</p>}
      {success && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">Footer settings saved.</p>}

      {footerData && (
        <FooterCustomization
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
