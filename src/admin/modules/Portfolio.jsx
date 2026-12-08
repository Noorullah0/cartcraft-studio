import React, { useCallback, useEffect, useState } from 'react';
import { sb, slugify, nowIso } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, ImageField, LinesField, Toggle, NumberField, Loading, Empty, Field, useUnsavedGuard } from '../ui';

const blank = (n) => ({ title: '', slug: '', category: 'Shopify Store', summary: '', highlights: [], image_url: '', image_alt: '', mobile_image_url: '', gallery: [], tags: [], live_url: '', featured: true, published: false, is_demo: false, sort_order: (n + 1) * 10 });

function Gallery({ value, onChange }) {
  const { openPicker } = useAdmin();
  const list = Array.isArray(value) ? value : [];
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= list.length) return; const n = [...list]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  const patch = (i, p) => onChange(list.map((g, k) => (k === i ? { ...g, ...p } : g)));
  return (
    <Field label="Extra gallery images" hint="Shown after the main image in the pop-up gallery. Swipe on phones, arrows on desktop.">
      <div className="a-imglist">
        {list.map((g, i) => (
          <div className="a-imglist__item" key={i}>
            <img src={g.url} alt="" />
            <input className="a-input" placeholder="Image description" value={g.alt || ''} onChange={(e) => patch(i, { alt: e.target.value })} />
            <input className="a-input" placeholder="Caption (optional)" value={g.caption || ''} onChange={(e) => patch(i, { caption: e.target.value })} />
            <div className="a-actions">
              <Btn small onClick={() => move(i, -1)} disabled={i === 0}>↑</Btn>
              <Btn small onClick={() => move(i, 1)} disabled={i === list.length - 1}>↓</Btn>
              <Btn small variant="danger" onClick={() => onChange(list.filter((_, k) => k !== i))}>Remove</Btn>
            </div>
          </div>
        ))}
      </div>
      <Btn small variant="primary" onClick={() => openPicker((urls) => onChange([...list, ...urls.map((url) => ({ url, alt: '', caption: '' }))]), { multiple: true })}>+ Add images</Btn>
    </Field>
  );
}

export default function Portfolio() {
  const { toast, fail, markChanged } = useAdmin();
  const [rows, setRows] = useState(null);
  const [edit, setEdit] = useState(null);
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);

  const load = useCallback(async () => {
    const { data, error } = await sb.from('portfolio_projects').select('*').order('sort_order', { ascending: true });
    if (error) { fail(error); setRows([]); return; }
    setRows(data || []);
  }, [fail]);
  useEffect(() => { load(); }, [load]);

  const set = (patch) => { setEdit((e) => ({ ...e, ...patch })); setDirty(true); };

  const save = async () => {
    const e = edit;
    if (!e.title.trim()) return toast('Project title is required', 'error');
    const slug = slugify(e.slug || e.title);
    if (rows.some((r) => r.slug === slug && r.id !== e.id)) return toast('Another project already uses this web address', 'error');
    const payload = { title: e.title.trim(), slug, category: e.category, summary: e.summary, highlights: e.highlights || [], image_url: e.image_url || '', image_alt: e.image_alt || '', mobile_image_url: e.mobile_image_url || '', gallery: e.gallery || [], tags: e.tags || [], live_url: e.live_url || '', featured: !!e.featured, published: !!e.published, is_demo: !!e.is_demo, sort_order: Number(e.sort_order) || 0, updated_at: nowIso() };
    const q = e.id ? sb.from('portfolio_projects').update(payload).eq('id', e.id) : sb.from('portfolio_projects').insert(payload);
    const { error } = await q;
    if (error) return fail(error);
    toast('Project saved'); setEdit(null); setDirty(false); await markChanged(); load();
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete project "${r.title}"?`)) return;
    const { error } = await sb.from('portfolio_projects').delete().eq('id', r.id);
    if (error) return fail(error); toast('Deleted'); await markChanged(); load();
  };
  const quick = async (r, p) => { const { error } = await sb.from('portfolio_projects').update({ ...p, updated_at: nowIso() }).eq('id', r.id); if (error) return fail(error); await markChanged(); load(); };
  const move = async (i, d) => {
    const j = i + d; if (j < 0 || j >= rows.length) return;
    const n = [...rows]; [n[i], n[j]] = [n[j], n[i]];
    const res = await Promise.all(n.map((r, k) => sb.from('portfolio_projects').update({ sort_order: (k + 1) * 10 }).eq('id', r.id)));
    if (res.some((x) => x.error)) return fail(res.find((x) => x.error).error);
    await markChanged(); load();
  };

  if (rows === null) return <Loading />;

  if (edit) {
    return (
      <>
        <PageHeader title={edit.id ? 'Edit project' : 'New project'} actions={<><Btn onClick={() => { if (!dirty || window.confirm('Discard unsaved changes?')) { setEdit(null); setDirty(false); } }}>← Back</Btn><Btn variant="primary" onClick={save}>Save project</Btn></>} />
        <Card title="Details">
          <div className="a-grid2">
            <Text label="Project title" value={edit.title} onChange={(v) => set({ title: v })} />
            <Text label="Web address (slug)" value={edit.slug} onChange={(v) => set({ slug: slugify(v) })} hint="Leave empty to auto-create from title" />
            <Text label="Category" value={edit.category} onChange={(v) => set({ category: v })} />
            <NumberField label="Order number" value={edit.sort_order} onChange={(v) => set({ sort_order: v })} />
          </div>
          <Area label="Short description" rows={4} value={edit.summary} onChange={(v) => set({ summary: v })} />
          <LinesField label="Key highlights" value={edit.highlights} onChange={(v) => set({ highlights: v })} />
          <LinesField label="Tags" rows={2} hint="One per line, e.g. Liquid, Speed, Mobile-first" value={edit.tags} onChange={(v) => set({ tags: v })} />
          <Text label="Live store link (optional)" value={edit.live_url} onChange={(v) => set({ live_url: v })} placeholder="https://" />
        </Card>
        <Card title="Images">
          <div className="a-grid2">
            <ImageField label="Main image (desktop)" value={edit.image_url} onChange={(v) => set({ image_url: v })} />
            <ImageField label="Mobile screenshot (optional)" value={edit.mobile_image_url} onChange={(v) => set({ mobile_image_url: v })} />
          </div>
          <Text label="Main image description (SEO)" value={edit.image_alt} onChange={(v) => set({ image_alt: v })} />
          <Gallery value={edit.gallery} onChange={(v) => set({ gallery: v })} />
        </Card>
        <Card title="Visibility">
          <Toggle label="Published (visible on website after Publish)" checked={edit.published} onChange={(v) => set({ published: v })} />
          <Toggle label="Featured on homepage" checked={edit.featured} onChange={(v) => set({ featured: v })} />
          <Toggle label='Mark as "Demo Concept" (shows a badge — use this for practice/sample designs, not real client work)' checked={edit.is_demo} onChange={(v) => set({ is_demo: v })} />
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Portfolio" subtitle="Add real projects only. Samples you designed yourself should be marked as Demo Concept." actions={<Btn variant="primary" onClick={() => setEdit(blank(rows.length))}>+ New project</Btn>} />
      {rows.length === 0 ? <Empty title="No projects yet" text="Add your first project." /> : (
        <Card>
          {rows.map((r, i) => (
            <div className={`a-row ${r.published ? '' : 'a-row--off'}`} key={r.id}>
              {r.image_url ? <img src={r.image_url} alt="" style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 6 }} /> : <div className="a-imagefield__empty" style={{ width: 64, height: 48 }}>none</div>}
              <div className="a-row__main">
                <strong>{r.title}</strong> {r.is_demo && <span className="a-pill a-pill--gold">Demo</span>} <span className={`a-pill ${r.published ? 'a-pill--green' : ''}`}>{r.published ? 'Published' : 'Draft'}</span>
                <div className="a-muted a-small">{r.category} · {(r.gallery || []).length} gallery images</div>
              </div>
              <div className="a-actions">
                <Btn small onClick={() => move(i, -1)} disabled={i === 0}>↑</Btn>
                <Btn small onClick={() => move(i, 1)} disabled={i === rows.length - 1}>↓</Btn>
                <Btn small onClick={() => quick(r, { published: !r.published })}>{r.published ? 'Unpublish' : 'Publish'}</Btn>
                <Btn small variant="primary" onClick={() => setEdit({ ...blank(0), ...r, highlights: r.highlights || [], gallery: r.gallery || [], tags: r.tags || [] })}>Edit</Btn>
                <Btn small variant="danger" onClick={() => remove(r)}>Delete</Btn>
              </div>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
