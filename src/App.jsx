import React from 'react';
import { Route, Routes, useParams } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import Layout from './components/Layout';
import DynamicPage, { CustomSlugPage } from './components/DynamicPage';
import PortfolioPage from './pages/PortfolioPage';
import ContactPage from './pages/ContactPage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminApp from './admin/AdminApp';

function SlugRoute() {
  const { slug } = useParams();
  return <Layout><CustomSlugPage slugParam={slug} /></Layout>;
}

export default function App() {
  return (
    <SiteProvider>
      <Routes>
        <Route path="/" element={<Layout><DynamicPage slug="home" /></Layout>} />
        <Route path="/services" element={<Layout><DynamicPage slug="services" /></Layout>} />
        <Route path="/portfolio" element={<Layout><PortfolioPage /></Layout>} />
        <Route path="/about" element={<Layout><DynamicPage slug="about" /></Layout>} />
        <Route path="/process" element={<Layout><DynamicPage slug="process" /></Layout>} />
        <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
        <Route path="/privacy-policy" element={<Layout><LegalPage type="privacy" /></Layout>} />
        <Route path="/terms" element={<Layout><LegalPage type="terms" /></Layout>} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/:slug" element={<SlugRoute />} />
        <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
      </Routes>
    </SiteProvider>
  );
}
