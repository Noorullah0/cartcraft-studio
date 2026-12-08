import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { sanitizeUrl, buildWhatsAppUrl } from '../lib/sanitize';

const isExternal = (path) => /^(https?:|mailto:|tel:)/i.test(path || '');

function NavTarget({ item, className, onClick, children }) {
  const path = sanitizeUrl(item.path) || '/';
  if (isExternal(path)) {
    return (
      <a href={path} className={className} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <NavLink
      to={path}
      end={path === '/'}
      onClick={onClick}
      className={({ isActive }) => `${className} ${isActive ? 'nav-link--active' : ''}`}
    >
      {children}
    </NavLink>
  );
}

export default function Header() {
  const { settings } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = Array.isArray(settings.nav_items) ? settings.nav_items : [];
  const ctaLink = sanitizeUrl(settings.header_cta_link) || '/contact?type=audit';
  const waUrl = buildWhatsAppUrl(settings.whatsapp_number, settings.whatsapp_default_message);
  const sticky = settings.header_sticky !== false;
  const close = () => setMenuOpen(false);

  // Stop the page behind the open phone menu from scrolling
  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  return (
    <header className={`site-header ${sticky ? '' : 'site-header--static'}`}>
      <div className="container header-inner">
        <Link to="/" className="brand-link" onClick={close}>
          {settings.logo_url ? (
            <img
              src={sanitizeUrl(settings.logo_url)}
              alt={settings.brand_name || 'CartCraft Studio'}
              className="brand-logo-img"
            />
          ) : (
            <span>{settings.brand_name || 'CartCraft Studio'}</span>
          )}
        </Link>

        <nav className="nav-desktop" aria-label="Main Navigation">
          {navItems.map((item, i) => {
            const kids = Array.isArray(item.children) ? item.children.filter((k) => k && k.label) : [];
            return (
              <div className="nav-item" key={item.id || `${item.path}-${i}`}>
                <NavTarget item={item} className="nav-link">
                  {item.label}
                  {kids.length > 0 && <span className="nav-caret" aria-hidden="true">▾</span>}
                </NavTarget>
                {kids.length > 0 && (
                  <div className="nav-dropdown">
                    {kids.map((kid, k) => (
                      <NavTarget key={k} item={kid} className="nav-dropdown__link">
                        {kid.label}
                      </NavTarget>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="header-actions">
          {settings.whatsapp_number && (
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              WhatsApp
            </a>
          )}
          <Link to={ctaLink} className="btn btn-primary btn-sm">
            {settings.header_cta_label || 'Get Free Audit'}
          </Link>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {menuOpen && createPortal(
        <div className="mobile-drawer">
          <Link to={ctaLink} className="btn btn-primary" onClick={close}>
            {settings.header_cta_label || 'Get Free Audit'}
          </Link>
          {settings.whatsapp_number && (
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" onClick={close}>
              Chat on WhatsApp
            </a>
          )}
          {navItems.map((item, i) => (
            <React.Fragment key={item.id || `${item.path}-${i}`}>
              <NavTarget item={item} className="mobile-nav-link" onClick={close}>
                {item.label}
              </NavTarget>
              {(Array.isArray(item.children) ? item.children : [])
                .filter((k) => k && k.label)
                .map((kid, k) => (
                  <NavTarget key={k} item={kid} className="mobile-nav-link mobile-nav-link--child" onClick={close}>
                    {kid.label}
                  </NavTarget>
                ))}
            </React.Fragment>
          ))}
        </div>,
        document.body
      )}
    </header>
  );
}