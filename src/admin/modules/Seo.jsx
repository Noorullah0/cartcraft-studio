import React, { useEffect, useState } from 'react';
import { sb, loadSettingsDoc, saveSettingsPatch, downloadFile } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, ImageField, Loading, useUnsavedGuard } from '../ui';

export default function Seo() {
  const { toast, fail, markChanged, go } = useAdmin();
  const [seo, setSeo] = useState(null);
  const [pages, setPages] = useState([]);
  const [domain, setDomain] = useState('https://');
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);
  useEffect(() => {
    loadSettingsDoc().then((s) => setSeo(s.seo_defaults)).catch(fail);
    sb.from('site_pages').select('slug,title,meta_title,meta_description,status,noindex').order('sort_order').then(({ data }) => setPages(data || []));
  }, [fail]);
  if (!seo) return <Loading />;
  const set = (p) => { setSeo((s) => ({ ...s, ...p })); setDirty(true); };
  const save = async () => { try { await saveSettingsPatch({ seo_defaults: seo }); setDirty(false); toast('SEO defaults saved. Press Publish to make them live.'); markChanged(); } catch (e) { fail(e); } };

  const base = domain.replace(/\/+$/, '');
  const okDomain = /^https:\/\/[^/\s]+\.[^/\s]+$/.test(base);
  const pub = pages.filter((p) => p.status === 'published' && !p.noindex);
  const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pub.map((p) => `  <url><loc>${base}${p.slug === 'home' ? '/' : `/${p.slug}`}</loc></url>`).join('\n')}\n</urlset>\n`;
  const robots = () => `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`;

  const problems = pages.filter((p) => p.status === 'published').flatMap((p) => {
    const out = [];
    if (!p.meta_title) out.push(`${p.title}: missing SEO title`);
    else if (p.meta_title.length > 65) out.push(`${p.title}: SEO title is long (${p.meta_title.length})`);
    if (!p.meta_description) out.push(`${p.title}: missing SEO description`);
    else if (p.meta_description.length > 165) out.push(`${p.title}: description is long (${p.meta_description.length})`);
    return out;
  });

  return (
    <>
      <PageHeader title="SEO" subtitle="How your website appears on Google and when shared." actions={<Btn variant="primary" onClick={save}>Save defaults</Btn>} />
      <Card title="Default search appearance">
        <Text label="Default title" value={seo.title} onChange={(v) => set({ title: v })} hint={`${(seo.title || '').length} characters (aim for under 60)`} />
        <Area label="Default description" rows={3} value={seo.description} onChange={(v) => set({ description: v })} hint={`${(seo.description || '').length} characters (aim for under 155)`} />
        <ImageField label="Default share image" value={seo.og_image} onChange={(v) => set({ og_image: v })} hint="1200×630 works best" />
        <p className="a-muted a-small">Each page can override these in Pages & Sections → Settings & SEO.</p>
      </Card>
      <Card title="SEO check" actions={<Btn small onClick={() => go('pages')}>Fix in Pages</Btn>}>
        {problems.length === 0 ? <p>All published pages have a title and description of good length.</p> : <ul>{problems.map((x) => <li key={x}>{x}</li>)}</ul>}
      </Card>
      <Card title="sitemap.xml & robots.txt">
        <p className="a-muted">Enter your real website address, download both files and put them in the <code>public/</code> folder of the project (replace the old ones), then deploy again.</p>
        <Text label="Website address" value={domain} onChange={setDomain} placeholder="https://yourdomain.com" />
        <div className="a-actions">
          <Btn disabled={!okDomain} onClick={() => downloadFile('sitemap.xml', sitemap(), 'application/xml')}>Download sitemap.xml</Btn>
          <Btn disabled={!okDomain} onClick={() => downloadFile('robots.txt', robots())}>Download robots.txt</Btn>
        </div>
      </Card>
    </>
  );
}
