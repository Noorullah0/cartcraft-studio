import React from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { sanitizeUrl, buildWhatsAppUrl } from '../lib/sanitize';

export default function Footer() {
  const { settings } = useSite();
  const columns = Array.isArray(settings.footer_columns) ? settings.footer_columns : [];
  const legalLinks = Array.isArray(settings.footer_legal_links) ? settings.footer_legal_links : [];
  const waUrl = buildWhatsAppUrl(settings.whatsapp_number, settings.whatsapp_default_message);
  const footerLogo = sanitizeUrl(settings.footer_logo_url);
  const social = Array.isArray(settings.social_links)
    ? settings.social_links.filter((x) => x && x.label && sanitizeUrl(x.url))
    : [];

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-link" style={{ color: 'var(--color-cream)', marginBottom: '12px' }}>
              {footerLogo ? (
                <img src={footerLogo} alt={settings.brand_name || 'CartCraft Studio'} className="brand-logo-img" />
              ) : (
                settings.brand_name || 'CartCraft Studio'
              )}
            </div>
            <p style={{ color: 'rgba(250, 248, 245, 0.88)', fontSize: '0.95rem' }}>
              {settings.footer_text || settings.tagline || 'We Build Shopify Stores That Help Brands Grow.'}
            </p>
            <p style={{ color: 'rgba(250, 248, 245, 0.72)', fontSize: '0.86rem' }}>
              {settings.experience_label || '2 Years Shopify Experience'} · {settings.location || 'Quetta, Pakistan'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '14px' }}>
              {social.length > 0
                ? social.map((x, i) => (
                    <a
                      key={i}
                      href={sanitizeUrl(x.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-light btn-sm"
                    >
                      {x.label}
                    </a>
                  ))
                : settings.linkedin_url && (
                    <a
                      href={sanitizeUrl(settings.linkedin_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-light btn-sm"
                    >
                      LinkedIn
                    </a>
                  )}
              {settings.whatsapp_number && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-cream btn-sm"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {columns.map((col, idx) => (
            <div key={col.id || idx}>
              <div className="footer-heading">{col.heading}</div>
              <ul className="footer-links">
                {(col.links || []).map((lnk, lIdx) => {
                  const safePath = sanitizeUrl(lnk.path) || '/';
                  const isExternal = lnk.external || safePath.startsWith('http');
                  return (
                    <li key={lIdx}>
                      {isExternal ? (
                        <a href={safePath} target="_blank" rel="noopener noreferrer">
                          {lnk.label}
                        </a>
                      ) : (
                        <Link to={safePath}>{lnk.label}</Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div>
            <div className="footer-heading">Direct Contact</div>
            <ul className="footer-links">
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </li>
              )}
              {settings.whatsapp_number && (
                <li>
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    WhatsApp: {settings.whatsapp_number}
                  </a>
                </li>
              )}
              <li>
                <Link to="/contact?type=audit">Request Free Store Audit</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            © {new Date().getFullYear()} {settings.copyright_text || 'CartCraft Studio. All rights reserved.'}
          </div>
          <div className="footer-legal">
            {legalLinks.map((item, idx) => (
              <Link key={idx} to={sanitizeUrl(item.path) || '/'}>
                {item.label}
              </Link>
            ))}
            <Link to="/admin">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
