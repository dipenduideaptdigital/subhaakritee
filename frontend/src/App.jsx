import React, { Suspense, lazy, useState, useEffect } from 'react';
import { useDynamicHead } from './hooks/useDynamicHead';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import MainLayout from './components/layout/MainLayout';
import LandingLayout from './components/layout/LandingLayout';
import AdminLayout from './components/layout/AdminLayout';
import SettingsLayout from './components/layout/SettingsLayout';
import LandingContainer from './pages/LandingContainer';
import MaintenancePage from './components/shared/MaintenancePage';
import { ContactAccess } from './components/dynamic-forms/AdminUi';

// Auth Pages
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const AdminSetup = lazy(() => import('./pages/AdminSetup'));

// Public Pages
const LandingReference = lazy(() => import('./pages/LandingReference'));
const LandingReference2 = lazy(() => import('./pages/LandingReference2'));
const DynamicPage = lazy(() => import('./pages/DynamicPage'));
const PreviewPage = lazy(() => import('./pages/PreviewPage')); 
const ContactUs = lazy(() => import('./pages/ContactUs'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const AboutUs = lazy(() => import('./pages/AboutUs'));
const ServicePage = lazy(() => import('./pages/ServicePage'));

// Admin Pages
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const HomeCustomization = lazy(() => import('./pages/admin/HomeCustomization'));
const PageList = lazy(() => import('./pages/admin/pages/PageList'));
const PageEditor = lazy(() => import('./pages/admin/pages/PageEditor'));
const ProjectList = lazy(() => import('./pages/admin/projects/ProjectList'));
const ProjectEditor = lazy(() => import('./pages/admin/projects/ProjectEditor'));
const ContactFormList = lazy(() => import('./pages/admin/contact-forms/ContactFormList'));
const ContactFormEditor = lazy(() => import('./pages/admin/contact-forms/ContactFormEditor'));
const ContactInbox = lazy(() => import('./pages/admin/contacts/ContactInbox'));
const FormEntriesDashboard = lazy(() => import('./pages/admin/contacts/FormEntriesDashboard'));
const ContactRoutingSettings = lazy(() => import('./pages/admin/contacts/ContactRoutingSettings'));
const BlogList = lazy(() => import('./pages/admin/blogs/BlogList'));
const BlogEditor = lazy(() => import('./pages/admin/blogs/BlogEditor'));
const TaxonomyManager = lazy(() => import('./pages/admin/blogs/TaxonomyManager'));
const GeneralSettings = lazy(() => import('./pages/admin/settings/GeneralSettings'));
const CmsSettings = lazy(() => import('./pages/admin/settings/CmsSettings'));
const HeaderSettings = lazy(() => import('./pages/admin/settings/HeaderSettings'));
const FooterSettings = lazy(() => import('./pages/admin/settings/FooterSettings'));
const WhatsAppSettings = lazy(() => import('./pages/admin/settings/WhatsAppSettings'));
const SystemStateSettings = lazy(() => import('./pages/admin/settings/SystemStateSettings'));
const RolesList = lazy(() => import('./pages/admin/roles/RolesList'));
const RoleEditor = lazy(() => import('./pages/admin/roles/RoleEditor'));
const UsersList = lazy(() => import('./pages/admin/users/UsersList'));
const MediaLibrary = lazy(() => import('./pages/admin/media/MediaLibrary'));

const GlobalSuspenseFallback = () => (
  <div className="min-h-[80vh] w-full flex items-center justify-center bg-[#fafafa]">
    <div className="w-10 h-10 border-4 border-zinc-200 border-t-[#3B82F6] rounded-full animate-spin"></div>
  </div>
);

const HomeCustomizationRoute = () => {
  const [searchParams] = useSearchParams();
  return searchParams.get('tab') === 'footer'
    ? <Navigate to="/admin/settings/footer" replace />
    : <HomeCustomization />;
};

function App() {
  useDynamicHead();
  const [maintenanceData, setMaintenanceData] = useState(null);

  useEffect(() => {
    const handleMaintenance = (e) => {
      const currentPath = window.location.pathname;
      
      if (
        !currentPath.startsWith('/admin') && 
        !currentPath.startsWith('/login') && 
        !currentPath.startsWith('/admin-setup')
      ) {
        setMaintenanceData(e.detail?.meta);
      }
    };

    window.addEventListener('system:maintenance', handleMaintenance);
    return () => window.removeEventListener('system:maintenance', handleMaintenance);
  }, []);

  if (maintenanceData) {
    return <MaintenancePage data={maintenanceData} />;
  }

  return (
    <HelmetProvider>
      <BrowserRouter>
        <Suspense fallback={<GlobalSuspenseFallback />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/admin-setup" element={<AdminSetup />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="home-customization" element={<HomeCustomizationRoute />} />
              <Route path="pages" element={<PageList />} />
              <Route path="pages/create" element={<PageEditor />} />
              <Route path="pages/edit/:id" element={<PageEditor />} />
              <Route path="site-pages" element={<PageList />} />
              <Route path="site-pages/create" element={<PageEditor />} />
              <Route path="site-pages/edit/:id" element={<PageEditor />} />
              <Route path="services" element={<PageList />} />
              <Route path="services/create" element={<PageEditor />} />
              <Route path="services/edit/:id" element={<PageEditor />} />
              
              <Route path="projects" element={<ProjectList />} />
              <Route path="projects/create" element={<ProjectEditor />} />
              <Route path="projects/edit/:id" element={<ProjectEditor />} />
              <Route path="contact-forms" element={<ContactAccess permissions={['contact_form.view']}><ContactFormList /></ContactAccess>} />
              <Route path="contact-forms/create" element={<ContactAccess permissions={['contact_form.create']}><ContactFormEditor /></ContactAccess>} />
              <Route path="contact-forms/edit/:id" element={<ContactAccess permissions={['contact_form.view', 'contact_form.edit']}><ContactFormEditor /></ContactAccess>} />
              <Route path="contacts/inbox" element={<ContactAccess permissions={['contact.view']}><FormEntriesDashboard /></ContactAccess>} />
              <Route path="contacts/inbox/:formId" element={<ContactAccess permissions={['contact.view']}><ContactInbox /></ContactAccess>} />
              <Route path="contacts/lead-routing" element={<ContactAccess permissions={['settings.manage']}><ContactRoutingSettings /></ContactAccess>} />
              <Route path="blogs" element={<BlogList />} />
              <Route path="blogs/create" element={<BlogEditor />} />
              <Route path="blogs/edit/:id" element={<BlogEditor />} />
              <Route path="blogs/taxonomies" element={<TaxonomyManager />} />
              <Route path="media" element={<MediaLibrary />} />
              
              <Route path="settings" element={<SettingsLayout />}>
                <Route path="general" element={<GeneralSettings />} />
                <Route path="users" element={<UsersList />} />
                <Route path="roles" element={<RolesList />} />
                <Route path="roles/create" element={<RoleEditor />} />
                <Route path="roles/edit/:id" element={<RoleEditor />} />
                <Route path="cms" element={<CmsSettings />} />
                <Route path="header" element={<HeaderSettings />} />
                <Route path="footer" element={<FooterSettings />} />
                <Route path="whatsapp" element={<WhatsAppSettings />} />
                <Route path="system" element={<SystemStateSettings />} />
              </Route>
            </Route>

            {/* Public Routes - Landing Pages */}
            <Route element={<LandingLayout />}>
              <Route path="/hero-preview" element={<LandingReference />} />
              <Route path="/hero-preview-2" element={<LandingReference2 />} />
            </Route>
            <Route element={<LandingLayout resolveFooter />}>
              <Route path="/preview/:token" element={<PreviewPage />} /> 
            </Route>

            {/* Public Routes - Main Pages */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<LandingContainer />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/services" element={<ServicePage />} />
              <Route path="/services/:slug" element={<ServicePage />} />
              
            </Route>

            {/* Dynamic Pages Catch-All: identify footer after loading CMS page */}
            <Route element={<MainLayout resolveFooter />}>
              <Route path="/*" element={<DynamicPage />} />
            </Route>
            
          </Routes>
        </Suspense>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
