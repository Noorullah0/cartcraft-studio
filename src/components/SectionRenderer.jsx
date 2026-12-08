import React from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { sanitizeUrl, buildWhatsAppUrl } from '../lib/sanitize';
import ProjectMedia from './ProjectMedia';
import {
  RichTextSection,
  ImageTextSection,
  GallerySection,
  VideoSection,
  StatsSection,
  CustomHtmlSection
} from './extraSections';

function SectionInner({ section, index = 0 }) {
  const { portfolio, reviews, settings } = useSite();

  if (!section || section.enabled === false) {
    return null;
  }

  const content = section.content || {};
  const altClass = index % 2 === 1 ? 'section-block--alt' : '';

  switch (section.section_type) {
    case 'hero': {
      const panelItems = Array.isArray(content.panel_items) ? content.panel_items : [];
      const heroImg = sanitizeUrl(content.image_url);
      return (
        <section className="hero-section">
          <div className="hero-bg" aria-hidden="true">
            <i className="hero-blob hero-blob--1" />
            <i className="hero-blob hero-blob--2" />
            <i className="hero-blob hero-blob--3" />
            <i className="hero-grid-lines" />
          </div>
          <div className="container hero-grid">
            <div className="hero-copy">
              {content.badge && <span className="eyebrow hero-badge">{content.badge}</span>}
              <h1 className="hero-title" aria-label={section.title}>
                {String(section.title || '').split(' ').map((w, i) => (
                  <React.Fragment key={i}>
                    <span className="hw" aria-hidden="true">
                      <span style={{ '--i': i }}>{w}</span>
                    </span>{' '}
                  </React.Fragment>
                ))}
              </h1>
              <p className="hero-sub" style={{ maxWidth: '620px' }}>
                {section.subtitle}
              </p>
              <div className="hero-actions">
                {content.primary_cta_label && (
                  <Link
                    to={sanitizeUrl(content.primary_cta_link) || '/contact'}
                    className="btn btn-primary"
                  >
                    {content.primary_cta_label}
                  </Link>
                )}
                {content.secondary_cta_label && (
                  <Link
                    to={sanitizeUrl(content.secondary_cta_link) || '/portfolio'}
                    className="btn btn-secondary"
                  >
                    {content.secondary_cta_label}
                  </Link>
                )}
              </div>
            </div>

            {(panelItems.length > 0 || heroImg) && (
              <aside className="hero-panel">
                {heroImg && (
                  <img src={heroImg} alt={content.image_alt || section.title || ''} className="hero-image" />
                )}
                {panelItems.length > 0 && (
                  <>
                    <h3>{content.panel_title || 'How We Help'}</h3>
                    <ul className="feature-list" style={{ marginBottom: 0 }}>
                      {panelItems.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </>
                )}
              </aside>
            )}
          </div>
        </section>
      );
    }

    case 'capabilities_strip': {
      const items = Array.isArray(content.items) ? content.items : [];
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="section-header">
              {section.title && <h2>{section.title}</h2>}
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            {items.length > 0 && (
              <div className="ticker" aria-hidden="true">
                <div className="ticker__track">
                  {[0, 1].map((k) => (
                    <div className="ticker__set" key={k}>
                      {items.map((item, i) => (
                        <span className="ticker__item" key={i}>{item.title}</span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="grid-4">
              {items.map((item, i) => (
                <div className="card" key={i}>
                  <div>
                    <h3>{item.title}</h3>
                    <p className="text-muted" style={{ marginBottom: 0 }}>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'packages': {
      const pkgs = Array.isArray(content.packages) ? content.packages : [];
      const btnLabel = content.cta_label || 'Request Custom Quote';
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Services & Scopes</span>
              <h2>{section.title}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="grid-3">
              {pkgs.map((pkg, i) => {
                const pkgName = pkg.name || `Package ${i + 1}`;
                const targetUrl = `/contact?package=${encodeURIComponent(pkgName)}`;
                return (
                  <article className="card" key={pkg.id || i}>
                    <div>
                      <span className="card-badge">Custom Quote</span>
                      <h3>{pkgName}</h3>
                      <p className="text-muted">{pkg.summary}</p>
                      {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                        <ul className="feature-list">
                          {pkg.features.map((f, fIdx) => (
                            <li key={fIdx}>{f}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <Link to={targetUrl} className="btn btn-primary">
                      {btnLabel}
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case 'portfolio_grid': {
      const limit = Number(content.limit) > 0 ? Number(content.limit) : portfolio.length;
      const items = portfolio.slice(0, limit);
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Portfolio</span>
              <h2>{section.title}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="grid-3">
              {items.map((proj) => {
                const safeLive = sanitizeUrl(proj.live_url);
                return (
                  <article className="card" key={proj.id || proj.slug}>
                    <div>
                      <ProjectMedia project={proj} />
                      <div className="badge-row">
                        <span className="card-badge">{proj.category || 'Shopify Store'}</span>
                        {proj.is_demo && <span className="card-badge card-badge--demo">Demo Concept</span>}
                      </div>
                      <h3>{proj.title}</h3>
                      <p className="text-muted">{proj.summary}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '12px' }}>
                      {safeLive && (
                        <a
                          href={safeLive}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                        >
                          View Live Store
                        </a>
                      )}
                      <Link to="/portfolio" className="btn btn-secondary btn-sm">
                        Details
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
            {content.cta_label && (
              <div style={{ marginTop: '32px' }}>
                <Link to={sanitizeUrl(content.cta_link) || '/portfolio'} className="btn btn-secondary">
                  {content.cta_label}
                </Link>
              </div>
            )}
          </div>
        </section>
      );
    }

    case 'custom_vs_apps': {
      const points = Array.isArray(content.points) ? content.points : [];
      return (
        <section className="section-block section-block--dark">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Architecture</span>
              <h2>{section.title}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="grid-3">
              {points.map((pt, i) => (
                <div className="card" key={i}>
                  <div>
                    <h3>{pt.title}</h3>
                    <p className="text-muted" style={{ marginBottom: 0 }}>{pt.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'industries': {
      const industries = Array.isArray(content.industries) ? content.industries : [];
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Industries</span>
              <h2>{section.title}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="grid-3">
              {industries.map((ind, i) => (
                <div className="card" key={i}>
                  <div>
                    <h3>{ind.name}</h3>
                    <p className="text-muted" style={{ marginBottom: 0 }}>{ind.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'process_steps': {
      const steps = Array.isArray(content.steps) ? content.steps : [];
      return (
        <section className="section-block section-block--dark">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Process</span>
              <h2>{section.title}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="grid-4">
              {steps.map((st, i) => (
                <div className="card" key={i}>
                  <div>
                    <span className="card-badge">Step {st.step || `0${i + 1}`}</span>
                    <h3>{st.title}</h3>
                    <p className="text-muted" style={{ marginBottom: 0 }}>{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'support_handover': {
      const items = Array.isArray(content.items) ? content.items : [];
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="card" style={{ padding: '32px' }}>
              <div className="section-header" style={{ marginBottom: '12px' }}>
                <span className="eyebrow">Handover & Support</span>
                <h2>{section.title}</h2>
                {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
              </div>
              <ul className="feature-list">
                {items.map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
              {content.cta_label && (
                <div>
                  <Link to={sanitizeUrl(content.cta_link) || '/process'} className="btn btn-secondary">
                    {content.cta_label}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    case 'audit_cta': {
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="card" style={{ padding: '36px', borderTopWidth: '4px' }}>
              <span className="eyebrow">Free Store Review</span>
              <h2>{section.title}</h2>
              <p className="text-muted" style={{ maxWidth: '640px' }}>{section.subtitle}</p>
              <div style={{ marginTop: '10px' }}>
                <Link to={sanitizeUrl(content.cta_link) || '/contact?type=audit'} className="btn btn-primary">
                  {content.cta_label || 'Request Free Store Audit'}
                </Link>
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'faq': {
      const faqs = Array.isArray(content.faqs) ? content.faqs : [];
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="section-header section-header--center">
              <span className="eyebrow">FAQ</span>
              <h2>{section.title}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="faq-list">
              {faqs.map((item, i) => (
                <details className="faq-item" key={i}>
                  <summary>
                    <span>{item.question}</span>
                    <span>+</span>
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'reviews_grid': {
      if (!Array.isArray(reviews) || reviews.length === 0) return null;
      return (
        <section className={`section-block ${altClass}`}>
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">Client Feedback</span>
              <h2>{section.title || 'Approved Reviews'}</h2>
              {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
            </div>
            <div className="grid-3">
              {reviews.map((rev) => (
                <article className="card" key={rev.id}>
                  <div>
                    <p style={{ fontStyle: 'italic' }}>“{rev.quote}”</p>
                  </div>
                  <div style={{ marginTop: '12px', fontSize: '0.9rem' }}>
                    <strong>{rev.author_name}</strong>
                    {rev.company_or_store ? ` · ${rev.company_or_store}` : ''}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'cta_banner': {
      const waUrl = buildWhatsAppUrl(settings.whatsapp_number, settings.whatsapp_default_message);
      return (
        <section className="section-block section-block--forest cta-glow">
          <div className="container" style={{ textAlign: 'center', maxWidth: '720px' }}>
            <h2>{section.title}</h2>
            <p style={{ color: 'rgba(250, 248, 245, 0.88)', fontSize: '1.05rem' }}>
              {section.subtitle}
            </p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link to={sanitizeUrl(content.primary_link) || '/contact'} className="btn btn-cream">
                {content.primary_label || 'Start an Inquiry'}
              </Link>
              {content.use_whatsapp && settings.whatsapp_number && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light"
                >
                  {content.secondary_label || 'Chat on WhatsApp'}
                </a>
              )}
            </div>
          </div>
        </section>
      );
    }

    case 'rich_text':
      return <RichTextSection section={section} altClass={altClass} />;
    case 'image_text':
      return <ImageTextSection section={section} altClass={altClass} />;
    case 'gallery':
      return <GallerySection section={section} altClass={altClass} />;
    case 'video':
      return <VideoSection section={section} altClass={altClass} />;
    case 'stats':
      return <StatsSection section={section} altClass={altClass} />;
    case 'custom_html':
      return <CustomHtmlSection section={section} altClass={altClass} />;

    default:
      return null;
  }
}

// Per-section style wrapper (background, text colour, spacing, alignment, desktop/mobile visibility).
// With no style set, nothing is wrapped, so existing layouts stay exactly as they were.
const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export default function SectionRenderer({ section, index = 0 }) {
  if (!section || section.enabled === false) return null;
  const st = section.style && typeof section.style === 'object' ? section.style : {};
  const inner = <SectionInner section={section} index={index} />;

  const bg = HEX.test(st.bg || '') ? st.bg : '';
  const color = HEX.test(st.text || '') ? st.text : '';
  const padTop = num(st.pad_top);
  const padBottom = num(st.pad_bottom);
  const align = ['left', 'center', 'right'].includes(st.align) ? st.align : '';
  const anchor = /^[a-z][\w-]{0,40}$/i.test(st.anchor || '') ? st.anchor : undefined;
  const classes = [];
  if (st.hide_desktop) classes.push('cc-hide-desktop');
  if (st.hide_mobile) classes.push('cc-hide-mobile');
  if (bg) classes.push('cc-has-bg');
  if (color) classes.push('cc-has-text');
  if (padTop !== null || padBottom !== null) classes.push('cc-has-pad');

  if (!classes.length && !align && !anchor) return inner;

  const style = {};
  if (bg) style.backgroundColor = bg;
  if (color) {
    style.color = color;
    style['--color-ink'] = color;
    style['--color-ink-muted'] = color;
  }
  if (align) style.textAlign = align;
  if (padTop !== null) style['--sec-pad-top'] = `${Math.max(0, Math.min(240, padTop))}px`;
  if (padBottom !== null) style['--sec-pad-bottom'] = `${Math.max(0, Math.min(240, padBottom))}px`;

  return (
    <div id={anchor} className={`cc-sec ${classes.join(' ')}`} style={style}>
      {inner}
    </div>
  );
}
