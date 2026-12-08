import React, { useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { applySeoMeta } from '../lib/seo';
import SectionRenderer from './SectionRenderer';
import NotFoundPage from '../pages/NotFoundPage';

const RESERVED = new Set(['admin', 'contact', 'portfolio', 'privacy-policy', 'terms']);

export default function DynamicPage({ slug }) {
  const { pages, sectionsByPage, settings, loadingCms } = useSite();
  const pageMeta = pages[slug];
  const sections = sectionsByPage[slug] || [];

  useEffect(() => {
    if (!pageMeta) return;
    const seoDefaults = settings.seo_defaults || {};
    applySeoMeta({
      title: pageMeta.meta_title || pageMeta.title || seoDefaults.title,
      description: pageMeta.meta_description || seoDefaults.description,
      canonicalPath: slug === 'home' ? '/' : `/${slug}`,
      ogImage: pageMeta.og_image || seoDefaults.og_image || '',
      siteName: settings.brand_name || 'CartCraft Studio'
    });
    let robots = document.querySelector('meta[name="robots"]');
    if (pageMeta.noindex) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, nofollow');
    } else if (robots) {
      robots.remove();
    }
  }, [slug, pageMeta, settings]);

  if (!pageMeta) {
    return loadingCms ? <div style={{ minHeight: '60vh' }} /> : <NotFoundPage />;
  }

  return (
    <>
      {sections.map((sec, idx) => (
        <SectionRenderer key={sec.id || idx} section={sec} index={idx} />
      ))}
    </>
  );
}

// Used by the catch-all route so pages created in the admin get a URL automatically.
export function CustomSlugPage({ slugParam }) {
  const slug = String(slugParam || '').toLowerCase();
  if (RESERVED.has(slug)) return <NotFoundPage />;
  return <DynamicPage slug={slug} />;
}
