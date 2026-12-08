import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Scroll reveal, header state, progress bar, card spotlight and number count-up.
// Everything is skipped for visitors who prefer reduced motion, and the page is fully visible without JS.
const REVEAL = [
  '.section-header', '.card', '.faq-item', '.hero-actions', '.split-grid__text', '.split-grid__media',
  '.gallery-item', '.video-frame', '.prose-narrow > *', '.footer-grid > *', '.form-card', '.filter-bar',
  '.ticker', '.custom-html > *'
].join(',');

function countUp(el) {
  const m = String(el.textContent).match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return;
  const [, pre, num, post] = m;
  const target = parseFloat(num.replace(/,/g, ''));
  if (!Number.isFinite(target) || target === 0) return;
  const dec = (num.split('.')[1] || '').length;
  const t0 = performance.now();
  const dur = 1300;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = pre + (target * eased).toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export default function useMotion() {
  const { pathname } = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--progress', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
        root.classList.toggle('is-scrolled', window.scrollY > 24);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    let cleanupMotion = () => {};
    if (!reduce) {
      root.classList.add('js-motion');
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('is-in');
            e.target.querySelectorAll?.('.stat-value').forEach(countUp);
            io.unobserve(e.target);
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -5% 0px' }
      );
      const seen = new WeakSet();
      const tag = () => {
        document.querySelectorAll(REVEAL).forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          if (el.classList.contains('is-in')) return;
          el.classList.add('rv');
          const idx = Array.prototype.indexOf.call(el.parentElement ? el.parentElement.children : [], el);
          el.style.setProperty('--i', String(Math.max(0, Math.min(idx, 6))));
          io.observe(el);
        });
      };
      tag();
      let pending = 0;
      const mo = new MutationObserver(() => {
        if (pending) return;
        pending = requestAnimationFrame(() => { pending = 0; tag(); });
      });
      const main = document.querySelector('main') || document.body;
      mo.observe(main, { childList: true, subtree: true });

      const move = (e) => {
        const card = e.target.closest?.('.card');
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - r.left}px`);
          card.style.setProperty('--my', `${e.clientY - r.top}px`);
        }
        const hero = e.target.closest?.('.hero-section');
        if (hero) {
          const r = hero.getBoundingClientRect();
          hero.style.setProperty('--hx', `${((e.clientX - r.left) / r.width) * 100}%`);
          hero.style.setProperty('--hy', `${((e.clientY - r.top) / r.height) * 100}%`);
        }
      };
      document.addEventListener('pointermove', move, { passive: true });

      cleanupMotion = () => {
        io.disconnect();
        mo.disconnect();
        document.removeEventListener('pointermove', move);
        root.classList.remove('js-motion');
      };
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      cleanupMotion();
    };
    // re-scan on every route change
  }, [pathname]);
}
