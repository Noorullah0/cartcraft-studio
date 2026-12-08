import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { applySeoMeta } from '../lib/seo';
import { sanitizeUrl } from '../lib/sanitize';
import SectionRenderer from '../components/SectionRenderer';
import ProjectMedia from '../components/ProjectMedia';

export default function PortfolioPage() {
  const { portfolio, pages, sectionsByPage, settings } = useSite();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const pageMeta = pages.portfolio || {};
  const topSections = sectionsByPage.portfolio || [];

  useEffect(() => {
    applySeoMeta({
      title: pageMeta.meta_title || 'Portfolio',
      description: pageMeta.meta_description,
      canonicalPath: '/portfolio',
      ogImage: pageMeta.og_image || '',
      siteName: settings.brand_name
    });
  }, [pageMeta, settings.brand_name]);

  const categories = [
    'All',
    ...Array.from(
      new Set(
        portfolio
          .map((item) => (item.category || '').trim())
          .filter(Boolean)
      )
    )
  ];

  const filtered =
    selectedCategory === 'All'
      ? portfolio
      : portfolio.filter((item) => item.category === selectedCategory);

  return (
    <>
      {topSections.map((sec, idx) => (
        <SectionRenderer key={sec.id || idx} section={sec} index={idx} />
      ))}

      <section className="section-block">
        <div className="container">
          <div className="filter-bar" role="tablist" aria-label="Filter portfolio by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${selectedCategory === cat ? 'filter-pill--active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid-3">
            {filtered.map((item) => {
              const safeLive = sanitizeUrl(item.live_url);
              return (
                <article className="card" key={item.id || item.slug}>
                  <div>
                    <ProjectMedia project={item} />
                    <div className="badge-row">
                      <span className="card-badge">{item.category || 'Shopify Store'}</span>
                      {item.is_demo && <span className="card-badge card-badge--demo">Demo Concept</span>}
                    </div>
                    <h3>{item.title}</h3>
                    <p className="text-muted">{item.summary}</p>
                    {Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="tag-row">
                        {item.tags.map((t, i) => (
                          <span className="tag-chip" key={i}>{t}</span>
                        ))}
                      </div>
                    )}
                    {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                      <ul className="feature-list">
                        {item.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
                    {safeLive && (
                      <a
                        href={safeLive}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        Visit Live Store
                      </a>
                    )}
                    <Link to="/contact" className="btn btn-secondary btn-sm">
                      Ask About This Style
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
