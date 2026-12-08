import React, { useCallback, useEffect, useRef, useState } from 'react';

// Full-screen image viewer: arrows, keyboard, swipe on phones, thumbnails, smooth fade.
export default function Lightbox({ items, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex);
  const touchX = useRef(null);
  const closeRef = useRef(null);
  const count = items.length;

  const go = useCallback(
    (delta) => setIndex((prev) => (prev + delta + count) % count),
    [count]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [go, onClose]);

  if (!count) return null;
  const current = items[index];

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50 && count > 1) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Image gallery" onClick={onClose}>
      <button type="button" className="lb-close" ref={closeRef} onClick={onClose} aria-label="Close gallery">
        ✕
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            className="lb-nav lb-nav--prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lb-nav lb-nav--next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
          >
            ›
          </button>
        </>
      )}
      <figure
        className="lb-stage"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <img key={index} className="lb-img" src={current.url} alt={current.alt || ''} />
        <figcaption>
          {current.caption ? `${current.caption} · ` : ''}
          {index + 1} / {count}
        </figcaption>
      </figure>
      {count > 1 && (
        <div className="lb-thumbs" onClick={(e) => e.stopPropagation()}>
          {items.map((it, i) => (
            <button
              type="button"
              key={i}
              className={`lb-thumb ${i === index ? 'lb-thumb--active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
            >
              <img src={it.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
