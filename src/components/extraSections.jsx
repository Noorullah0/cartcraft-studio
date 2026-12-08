import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { sanitizeUrl, formatPlainTextParagraphs } from '../lib/sanitize';
import Lightbox from './Lightbox';

function Header({ section, eyebrow, center }) {
  if (!section.title && !section.subtitle && !eyebrow) return null;
  return (
    <div className={`section-header ${center ? 'section-header--center' : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      {section.title && <h2>{section.title}</h2>}
      {section.subtitle && <p className="text-muted">{section.subtitle}</p>}
    </div>
  );
}

function CtaButton({ label, link, fallback = '/contact' }) {
  if (!label) return null;
  const href = sanitizeUrl(link) || fallback;
  const external = /^https?:\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:');
  return external ? (
    <a href={href} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  ) : (
    <Link to={href} className="btn btn-primary">
      {label}
    </Link>
  );
}

export function RichTextSection({ section, altClass }) {
  const c = section.content || {};
  const paragraphs = formatPlainTextParagraphs(c.body);
  return (
    <section className={`section-block ${altClass}`}>
      <div className="container">
        <div className={c.width === 'wide' ? '' : 'prose-narrow'}>
          <Header section={section} eyebrow={c.eyebrow} />
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <CtaButton label={c.cta_label} link={c.cta_link} />
        </div>
      </div>
    </section>
  );
}

export function ImageTextSection({ section, altClass }) {
  const c = section.content || {};
  const img = sanitizeUrl(c.image_url);
  const paragraphs = formatPlainTextParagraphs(c.body);
  const imageLeft = c.image_position === 'left';
  return (
    <section className={`section-block ${altClass}`}>
      <div className="container split-grid">
        <div className={`split-grid__text ${imageLeft ? 'split-grid__text--right' : ''}`}>
          <Header section={section} eyebrow={c.eyebrow} />
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <CtaButton label={c.cta_label} link={c.cta_link} />
        </div>
        {img && (
          <div className={`split-grid__media ${imageLeft ? 'split-grid__media--left' : ''}`}>
            <img src={img} alt={c.image_alt || section.title || ''} loading="lazy" />
          </div>
        )}
      </div>
    </section>
  );
}

export function GallerySection({ section, altClass }) {
  const c = section.content || {};
  const images = useMemo(
    () =>
      (Array.isArray(c.images) ? c.images : [])
        .map((g) => ({ url: sanitizeUrl(g?.url), alt: g?.alt || '', caption: g?.caption || '' }))
        .filter((g) => g.url),
    [c.images]
  );
  const [open, setOpen] = useState(null);
  const cols = [2, 3, 4].includes(Number(c.columns)) ? Number(c.columns) : 3;
  if (!images.length) return null;
  return (
    <section className={`section-block ${altClass}`}>
      <div className="container">
        <Header section={section} />
        <div className={`gallery-grid gallery-grid--${cols}`}>
          {images.map((img, i) => (
            <button
              type="button"
              className="gallery-item"
              key={i}
              onClick={() => setOpen(i)}
              aria-label={img.caption || img.alt || `Open image ${i + 1}`}
            >
              <img src={img.url} alt={img.alt} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      {open !== null && <Lightbox items={images} startIndex={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

// Only YouTube, Vimeo and direct video files are allowed.
export function toVideo(url) {
  try {
    const u = new URL(String(url || '').trim());
    if (!['http:', 'https:'].includes(u.protocol)) return null;
    const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') || '';
      const parts = u.pathname.split('/').filter(Boolean);
      if (!id && ['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1] || '';
    }
    if (id && /^[\w-]{6,20}$/.test(id)) {
      return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === 'vimeo.com') {
      const vid = u.pathname.split('/').filter(Boolean)[0];
      if (/^\d+$/.test(vid || '')) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vid}` };
    }
    if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) return { kind: 'video', src: u.toString() };
  } catch {
    /* ignore */
  }
  return null;
}

export function VideoSection({ section, altClass }) {
  const c = section.content || {};
  const video = toVideo(c.video_url);
  if (!video) return null;
  return (
    <section className={`section-block ${altClass}`}>
      <div className="container">
        <Header section={section} />
        <div className="video-frame">
          {video.kind === 'iframe' ? (
            <iframe
              src={video.src}
              title={section.title || 'Video'}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <video src={video.src} controls preload="metadata" playsInline />
          )}
        </div>
      </div>
    </section>
  );
}

export function StatsSection({ section, altClass }) {
  const items = Array.isArray(section.content?.items) ? section.content.items : [];
  if (!items.length) return null;
  return (
    <section className={`section-block ${altClass}`}>
      <div className="container">
        <Header section={section} center />
        <div className="grid-4">
          {items.map((it, i) => (
            <div className="card stat-card" key={i}>
              <div>
                <div className="stat-value">{it.value}</div>
                <p className="text-muted" style={{ marginBottom: 0 }}>{it.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

let hookInstalled = false;
function installLinkHook() {
  if (hookInstalled) return;
  hookInstalled = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}

export function cleanHtml(html) {
  installLinkHook();
  return DOMPurify.sanitize(String(html || ''), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'iframe', 'object', 'embed', 'link', 'meta', 'base'],
    FORBID_ATTR: ['srcdoc', 'formaction'],
    ADD_ATTR: ['target']
  });
}

export function CustomHtmlSection({ section, altClass }) {
  const html = useMemo(() => cleanHtml(section.content?.html), [section.content?.html]);
  if (!html) return null;
  return (
    <section className={`section-block ${altClass}`}>
      <div className="container custom-html" dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  );
}
