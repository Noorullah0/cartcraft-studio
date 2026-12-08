export function applySeoMeta({
  title,
  description,
  canonicalPath = '/',
  ogImage = '',
  siteName = 'CartCraft Studio'
}) {
  const fullTitle = title
    ? title.includes(siteName)
      ? title
      : `${title} | ${siteName}`
    : `${siteName} | We Build Shopify Stores That Help Brands Grow.`;

  document.title = fullTitle;

  const setMeta = (attrName, attrValue, content) => {
    if (!content) return;
    let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, attrValue);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('name', 'description', description);
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:site_name', siteName);
  if (ogImage) {
    setMeta('property', 'og:image', ogImage);
  }

  const origin = window.location.origin || 'https://cartcraftstudio.com';
  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = `${origin}${cleanPath}`;

  let linkEl = document.querySelector('link[rel="canonical"]');
  if (!linkEl) {
    linkEl = document.createElement('link');
    linkEl.setAttribute('rel', 'canonical');
    document.head.appendChild(linkEl);
  }
  linkEl.setAttribute('href', canonicalUrl);
}
