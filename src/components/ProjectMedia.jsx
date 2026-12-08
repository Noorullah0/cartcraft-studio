import React, { useMemo, useState } from 'react';
import { sanitizeUrl } from '../lib/sanitize';
import Lightbox from './Lightbox';

// Cover image + thumbnails for one portfolio project. Click opens the lightbox gallery.
export function projectImages(project) {
  const list = [];
  const cover = sanitizeUrl(project.image_url);
  if (cover) list.push({ url: cover, alt: project.image_alt || project.title, caption: 'Desktop' });
  (Array.isArray(project.gallery) ? project.gallery : []).forEach((g) => {
    const url = sanitizeUrl(typeof g === 'string' ? g : g?.url);
    if (url) list.push({ url, alt: g?.alt || project.title, caption: g?.caption || '' });
  });
  const mobile = sanitizeUrl(project.mobile_image_url);
  if (mobile) list.push({ url: mobile, alt: `${project.title} mobile view`, caption: 'Mobile' });
  return list;
}

export default function ProjectMedia({ project }) {
  const images = useMemo(() => projectImages(project), [project]);
  const [open, setOpen] = useState(null);

  if (!images.length) {
    return <div className="portfolio-placeholder">{project.title}</div>;
  }

  return (
    <div className="project-media">
      <button
        type="button"
        className="project-media__cover"
        onClick={() => setOpen(0)}
        aria-label={`Open gallery for ${project.title}`}
      >
        <img src={images[0].url} alt={images[0].alt} className="portfolio-thumb" loading="lazy" />
        {images.length > 1 && <span className="project-media__count">{images.length} photos</span>}
      </button>
      {images.length > 1 && (
        <div className="project-media__thumbs">
          {images.slice(1, 5).map((img, i) => (
            <button
              type="button"
              key={i}
              className="project-media__thumb"
              onClick={() => setOpen(i + 1)}
              aria-label={`Open image ${i + 2}`}
            >
              <img src={img.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      {open !== null && <Lightbox items={images} startIndex={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
