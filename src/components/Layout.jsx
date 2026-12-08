import React from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppUrl, sanitizeUrl } from '../lib/sanitize';
import useMotion from '../lib/useMotion';
import { useLocation } from 'react-router-dom';

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function AnnouncementBar({ data }) {
  if (!data || !data.enabled || !data.text) return null;
  const link = sanitizeUrl(data.link);
  const style = {};
  if (HEX.test(data.bg || '')) style.backgroundColor = data.bg;
  if (HEX.test(data.color || '')) style.color = data.color;
  const external = /^https?:\/\//i.test(link);
  return (
    <div className="announce-bar" style={style} role="note">
      <div className="container announce-bar__inner">
        <span>{data.text}</span>
        {link && data.link_label &&
          (external ? (
            <a href={link} target="_blank" rel="noopener noreferrer">{data.link_label}</a>
          ) : (
            <Link to={link}>{data.link_label}</Link>
          ))}
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const { settings, isPreview } = useSite();
  const waUrl = buildWhatsAppUrl(settings.whatsapp_number, settings.whatsapp_default_message);
  const { pathname } = useLocation();
  useMotion();

  return (
    <div className="site-shell">
      <div className="scroll-progress" aria-hidden="true" />
      {isPreview && (
        <div className="preview-banner" role="status">
          Draft preview: this is what your site will look like after you press Publish. Visitors do not see it.
        </div>
      )}
      <AnnouncementBar data={settings.announcement} />
      <Header />
      <main key={pathname} className="page-enter">{children}</main>
      <Footer />
      {settings.whatsapp_number && (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-float"
          aria-label="Chat on WhatsApp"
        >
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}
