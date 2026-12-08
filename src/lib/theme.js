// Theme engine: turns settings.theme + settings.custom_css into live CSS variables.
// Public site and admin preview both use this. Empty theme = original brand look (tokens.css).

export const HEADING_FONTS = [
  { name: 'Playfair Display', generic: 'Georgia, serif' },
  { name: 'Cormorant Garamond', generic: 'Georgia, serif' },
  { name: 'DM Serif Display', generic: 'Georgia, serif' },
  { name: 'Lora', generic: 'Georgia, serif' },
  { name: 'Libre Baskerville', generic: 'Georgia, serif' },
  { name: 'Merriweather', generic: 'Georgia, serif' },
  { name: 'DM Sans', generic: 'sans-serif' },
  { name: 'Inter', generic: 'sans-serif' },
  { name: 'Poppins', generic: 'sans-serif' },
  { name: 'Montserrat', generic: 'sans-serif' },
  { name: 'Raleway', generic: 'sans-serif' }
];

export const BODY_FONTS = [
  { name: 'DM Sans', generic: 'sans-serif' },
  { name: 'Inter', generic: 'sans-serif' },
  { name: 'Poppins', generic: 'sans-serif' },
  { name: 'Nunito Sans', generic: 'sans-serif' },
  { name: 'Open Sans', generic: 'sans-serif' },
  { name: 'Lato', generic: 'sans-serif' },
  { name: 'Work Sans', generic: 'sans-serif' },
  { name: 'Manrope', generic: 'sans-serif' }
];

export const DEFAULT_THEME = {
  heading_font: 'Playfair Display',
  body_font: 'DM Sans',
  primary: '#2C4A3E',
  accent: '#C89B6E',
  background: '#FAF8F5',
  text: '#1A2420',
  button_bg: '#2C4A3E',
  button_text: '#FAF8F5',
  radius: 10,
  container_max: 1200,
  section_space: 84
};

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const FONT_NAMES = new Set([...HEADING_FONTS, ...BODY_FONTS].map((f) => f.name));

function isHex(v) {
  return typeof v === 'string' && HEX.test(v.trim());
}

function toRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function toHex(rgb) {
  return '#' + rgb.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
}

// factor < 1 darkens, > 1 lightens toward white
export function shade(hex, factor) {
  const rgb = toRgb(hex);
  if (factor <= 1) return toHex(rgb.map((c) => c * factor));
  return toHex(rgb.map((c) => c + (255 - c) * (factor - 1)));
}

export function mix(hexA, hexB, amountB) {
  const a = toRgb(hexA);
  const b = toRgb(hexB);
  return toHex(a.map((c, i) => c * (1 - amountB) + b[i] * amountB));
}

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function fontLink(heading, body) {
  const wanted = [heading, body].filter((f, i, arr) => f && FONT_NAMES.has(f) && arr.indexOf(f) === i);
  if (!wanted.length) return '';
  const fam = wanted.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700`).join('&');
  return `https://fonts.googleapis.com/css2?${fam}&display=swap`;
}

function familyCss(name, list) {
  const f = list.find((x) => x.name === name);
  return f ? `'${f.name}', ${f.generic}` : '';
}

// Block @import, external urls with javascript:, and anything that could close the <style> tag.
export function cleanCustomCss(css) {
  if (!css || typeof css !== 'string') return '';
  return css
    .replace(/<\/?style[^>]*>/gi, '')
    .replace(/@import[^;]*;?/gi, '')
    .replace(/expression\s*\(/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/<!--|-->/g, '');
}

const VAR_KEYS = [
  '--color-forest', '--color-forest-dark', '--color-forest-soft', '--color-gold', '--color-gold-dark',
  '--color-cream', '--color-cream-alt', '--color-ink', '--color-ink-muted',
  '--btn-bg', '--btn-bg-hover', '--btn-text',
  '--font-serif', '--font-sans',
  '--radius-sm', '--radius-md', '--radius-lg', '--container-max',
  '--section-pad', '--section-pad-sm'
];

export function applyTheme(settings) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const t = (settings && settings.theme && typeof settings.theme === 'object') ? settings.theme : {};

  VAR_KEYS.forEach((k) => root.style.removeProperty(k));

  if (isHex(t.primary)) {
    root.style.setProperty('--color-forest', t.primary);
    root.style.setProperty('--color-forest-dark', shade(t.primary, 0.78));
    root.style.setProperty('--color-forest-soft', mix(t.primary, '#ffffff', 0.9));
  }
  if (isHex(t.accent)) {
    root.style.setProperty('--color-gold', t.accent);
    root.style.setProperty('--color-gold-dark', shade(t.accent, 0.85));
  }
  if (isHex(t.background)) {
    root.style.setProperty('--color-cream', t.background);
    root.style.setProperty('--color-cream-alt', shade(t.background, 0.97));
  }
  if (isHex(t.text)) {
    root.style.setProperty('--color-ink', t.text);
    root.style.setProperty('--color-ink-muted', mix(t.text, isHex(t.background) ? t.background : '#FAF8F5', 0.3));
  }
  if (isHex(t.button_bg)) {
    root.style.setProperty('--btn-bg', t.button_bg);
    root.style.setProperty('--btn-bg-hover', shade(t.button_bg, 0.85));
  }
  if (isHex(t.button_text)) {
    root.style.setProperty('--btn-text', t.button_text);
  }

  const h = familyCss(t.heading_font, HEADING_FONTS);
  const b = familyCss(t.body_font, BODY_FONTS);
  if (h) root.style.setProperty('--font-serif', h);
  if (b) root.style.setProperty('--font-sans', b);

  if (t.radius !== undefined && t.radius !== '') {
    const md = clampNum(t.radius, 0, 32, 10);
    root.style.setProperty('--radius-md', `${md}px`);
    root.style.setProperty('--radius-sm', `${Math.round(md * 0.6)}px`);
    root.style.setProperty('--radius-lg', `${Math.round(md * 1.6)}px`);
  }
  if (t.container_max !== undefined && t.container_max !== '') {
    root.style.setProperty('--container-max', `${clampNum(t.container_max, 960, 1500, 1200)}px`);
  }
  if (t.section_space !== undefined && t.section_space !== '') {
    const sp = clampNum(t.section_space, 32, 160, 84);
    root.style.setProperty('--section-pad', `${sp}px`);
    root.style.setProperty('--section-pad-sm', `${Math.round(sp * 0.76)}px`);
  }

  // Fonts (Google Fonts, whitelisted names only)
  const href = fontLink(t.heading_font, t.body_font);
  let link = document.getElementById('cc-theme-fonts');
  if (href) {
    if (!link) {
      link = document.createElement('link');
      link.id = 'cc-theme-fonts';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
  } else if (link) {
    link.remove();
  }

  // Custom global CSS
  let style = document.getElementById('cc-custom-css');
  const css = cleanCustomCss(settings && settings.custom_css);
  if (css) {
    if (!style) {
      style = document.createElement('style');
      style.id = 'cc-custom-css';
      document.head.appendChild(style);
    }
    if (style.textContent !== css) style.textContent = css;
  } else if (style) {
    style.remove();
  }
}
