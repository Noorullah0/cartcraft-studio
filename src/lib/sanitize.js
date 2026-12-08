// Lightweight HTML & URL helpers to prevent XSS and unsafe javascript: links

export function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

export function buildWhatsAppUrl(phoneNumber, text = '') {
  const digits = String(phoneNumber || '').replace(/[^0-9]/g, '');
  if (!digits) return '/contact';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function stripHtml(html) {
  if (!html || typeof html !== 'string') return '';
  return html.replace(/<[^>]*>/g, '').trim();
}

export function formatPlainTextParagraphs(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  return rawText
    .split(/\n\s*\n/)
    .map((p) => stripHtml(p).trim())
    .filter(Boolean);
}
