import React, { useCallback, useEffect, useState } from 'react';
import { sb, slugify, nowIso, uid } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, ImageField, Toggle, Loading, Empty, SelectField } from '../ui';
import { DEFAULT_PAGES, DEFAULT_SECTIONS } from '../../data/content';

const RESERVED = ['admin', 'contact', 'portfolio', 'blog', 'privacy', 'terms', 'api', 'assets'];

export default function Pages() {
  const { go, toast, fail, markChanged } = useAdmin();
  const [pages, setPages] = useState(null);
  const [counts, setCounts] = useState({});
  const [edit, setEdit] = useState(null);
  const [adding, setAdding] = useState(false);
  const [nw, setNw] = useState({ title: '', slug: '' });

  const load = useCallback(async () => {
    const [p, s] = await Promise.all([
      sb.from('site_pages').select('*').order('sort_order', { ascending: true }),
      sb.from('site_sections').select('page_slug')
    ]);
    if (p.error) { fail(p.error); setPages([]); return; }
    const c = {};
    (s.data || []).forEach((x) => { c[x.page_slug] = (c[x.page_slug] || 0) + 1; });
    setCounts(c);
    setPages(p.data || []);
  }, [fail]);
  useEffect(() => { load(); }, [load]);

  const seed = async () => {
    try {
      const rows = Object.values(DEFAULT_PAGES).map((p) => ({ ...p, updated_at: nowIso() }));
      const r1 = await sb.from('site_pages').upsert(rows, { onConflict: 'slug', ignoreDuplicates: true });
      if (r1.error) throw r1.error;
      const secs = Object.values(DEFAULT_SECTIONS).flat().map((s) => ({ ...s, updated_at: nowIso() }));
      const r2 = await sb.from('site_sections').upsert(secs, { onConflict: 'id', ignoreDuplicates: true });
      if (r2.error) throw r2.error;
      toast('Default pages and sections loaded');
      await markChanged();
      load();
    } catch (e) { fail(e); }
  };

  const addPage = async () => {
    const slug = slugify(nw.slug || nw.title);
    if (!nw.title.trim() || !slug) return toast('Enter a page title', 'error');
    if (RESERVED.includes(slug) || pages.some((p) => p.slug === slug)) return toast(`The address "/${slug}" is already used or reserved`, 'error');
    const { error } = await sb.from('site_pages').insert({ slug, title: nw.title.trim(), meta_title: nw.title.trim(), status: 'draft', sort_order: (pages.length + 1) * 10 });
    if (error) return fail(error);
    toast('Page created as Draft. Add sections, then set it to Published.');
    setAdding(false); setNw({ title: '', slug: '' }); await markChanged(); go('builder', { slug });
  };

  const save = async () => {
    const { slug, ...rest } = edit;
    const { error } = await sb.from('site_pages').update({ title: rest.title, meta_title: rest.meta_title, meta_description: rest.meta_description, og_image: rest.og_image, status: rest.status, noindex: !!rest.noindex, updated_at: nowIso() }).eq('slug', slug);
    if (error) return fail(error);
    toast('Page saved'); setEdit(null); await markChanged(); load();
  };

  const duplicate = async (p) => {
    let slug = `${p.slug}-copy`; let n = 2;
    while (pages.some((x) => x.slug === slug)) slug = `${p.slug}-copy-${n++}`;
    const ins = await sb.from('site_pages').insert({ slug, title: `${p.title} (copy)`, meta_title: p.meta_title, meta_description: p.meta_description, og_image: p.og_image, status: 'draft', sort_order: (pages.length + 1) * 10 });
    if (ins.error) return fail(ins.error);
    const { data } = await sb.from('site_sections').select('*').eq('page_slug', p.slug);
    if (data?.length) {
      const copy = data.map((s) => ({ ...s, id: uid(`sec-${slug}`), page_slug: slug, updated_at: nowIso() }));
      const r = await sb.from('site_sections').insert(copy);
      if (r.error) return fail(r.error);
    }
    toast(`Duplicated as /${slug} (Draft)`); await markChanged(); load();
  };

  const remove = async (p) => {
    const msg = `Delete page "${p.title}" and its ${counts[p.slug] || 0} sections? This cannot be undone.${['home'].includes(p.slug) ? '\n\nWARNING: this is your Home page.' : ''}`;
    if (!window.confirm(msg)) return;
    const { error } = await sb.from('site_pages').delete().eq('slug', p.slug);
    if (error) return fail(error);
    toast('Page deleted'); await markChanged(); load();
  };

  const move = async (i, d) => {
    const j = i + d; if (j < 0 || j >= pages.length) return;
    const a = pages[i]; const b = pages[j];
    const r = await Promise.all([
      sb.from('site_pages').update({ sort_order: j * 10 + 5 }).eq('slug', a.slug),
      sb.from('site_pages').update({ sort_order: i * 10 + 5 }).eq('slug', b.slug)
    ]);
    if (r.some((x) => x.error)) return fail(r.find((x) => x.error).error);
    await markChanged(); load();
  };

  if (pages === null) return <Loading />;

  return (
    <>
      <PageHeader
        title="Pages & Sections"
        subtitle="Every page of your website. Open a page to add, edit, hide and reorder its sections."
        actions={<Btn variant="primary" onClick={() => setAdding(true)}>+ New page</Btn>}
      />
      {adding && (
        <Card title="New page">
          <div className="a-grid2">
            <Text label="Page title" value={nw.title} onChange={(v) => setNw({ ...nw, title: v })} placeholder="e.g. Shopify Speed Optimization" />
            <Text label="Web address" value={nw.slug} onChange={(v) => setNw({ ...nw, slug: slugify(v) })} hint={`yoursite.com/${slugify(nw.slug || nw.title) || '…'}`} />
          </div>
          <div className="a-actions"><Btn variant="primary" onClick={addPage}>Create page</Btn><Btn onClick={() => setAdding(false)}>Cancel</Btn></div>
        </Card>
      )}
      {pages.length === 0 ? (
        <Empty title="No pages in the database yet" text="Your website currently shows built-in default content. Load the same pages into the editor so you can change them." action={<Btn variant="primary" onClick={seed}>Load default pages & sections</Btn>} />
      ) : (
        <Card>
          {pages.map((p, i) => (
            <div key={p.slug} className={`a-row ${p.status !== 'published' ? 'a-row--off' : ''}`}>
              <div className="a-row__main">
                <strong>{p.title}</strong> <span className="a-muted">/{p.slug === 'home' ? '' : p.slug}</span>{' '}
                <span className={`a-pill ${p.status === 'published' ? 'a-pill--green' : 'a-pill--gold'}`}>{p.status === 'published' ? 'Published' : 'Hidden / Draft'}</span>
                <div className="a-muted a-small">{counts[p.slug] || 0} sections</div>
              </div>
              <div className="a-actions">
                <Btn small onClick={() => move(i, -1)} disabled={i === 0}>↑</Btn>
                <Btn small onClick={() => move(i, 1)} disabled={i === pages.length - 1}>↓</Btn>
                <Btn small variant="primary" onClick={() => go('builder', { slug: p.slug })}>Edit sections</Btn>
                <Btn small onClick={() => setEdit({ ...p })}>Settings & SEO</Btn>
                <Btn small onClick={() => duplicate(p)}>Duplicate</Btn>
                <Btn small variant="danger" onClick={() => remove(p)}>Delete</Btn>
              </div>
            </div>
          ))}
          <p className="a-muted a-small" style={{ marginBottom: 0 }}>Note: a new page appears in the menu only after you add it in Header & Footer → Menu. Links to hidden pages show "page not found".</p>
        </Card>
      )}
      {edit && (
        <Card title={`Settings & SEO — ${edit.title}`}>
          <Text label="Page title (admin name)" value={edit.title} onChange={(v) => setEdit({ ...edit, title: v })} />
          <Text label="SEO title (Google)" value={edit.meta_title} maxLength={70} onChange={(v) => setEdit({ ...edit, meta_title: v })} hint={`${(edit.meta_title || '').length}/60 recommended`} />
          <Area label="SEO description (Google)" rows={3} value={edit.meta_description} onChange={(v) => setEdit({ ...edit, meta_description: v })} hint={`${(edit.meta_description || '').length}/155 recommended`} />
          <ImageField label="Social share image" value={edit.og_image} onChange={(v) => setEdit({ ...edit, og_image: v })} />
          <SelectField label="Status" value={edit.status} onChange={(v) => setEdit({ ...edit, status: v })} options={[{ value: 'published', label: 'Published (visible)' }, { value: 'draft', label: 'Draft / hidden' }]} />
          <Toggle label="Ask search engines NOT to index this page" checked={edit.noindex} onChange={(v) => setEdit({ ...edit, noindex: v })} />
          <div className="a-actions"><Btn variant="primary" onClick={save}>Save page</Btn><Btn onClick={() => setEdit(null)}>Cancel</Btn></div>
        </Card>
      )}
    </>
  );
}
