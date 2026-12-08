import React, { useCallback, useEffect, useState } from 'react';
import { sb, slugify, nowIso } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, ImageField, Toggle, Loading, Empty, useUnsavedGuard } from '../ui';

const blank = () => ({ title: '', slug: '', excerpt: '', content: '', category: 'Shopify CRO', cover_image: '', cover_alt: '', published: false });

export default function Blog() {
  const { toast, fail, markChanged } = useAdmin();
  const [rows, setRows] = useState(null);
  const [edit, setEdit] = useState(null);
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);
  const load = useCallback(async () => { const { data, error } = await sb.from('blog_posts').select('*').order('created_at', { ascending: false }); if (error) fail(error); setRows(data || []); }, [fail]);
  useEffect(() => { load(); }, [load]);
  const set = (p) => { setEdit((e) => ({ ...e, ...p })); setDirty(true); };

  const save = async () => {
    if (!edit.title.trim()) return toast('Title is required', 'error');
    const slug = slugify(edit.slug || edit.title);
    const payload = { title: edit.title.trim(), slug, excerpt: edit.excerpt, content: edit.content, category: edit.category, cover_image: edit.cover_image, cover_alt: edit.cover_alt, published: edit.published, published_at: edit.published ? edit.published_at || nowIso() : null, updated_at: nowIso() };
    const { error } = await (edit.id ? sb.from('blog_posts').update(payload).eq('id', edit.id) : sb.from('blog_posts').insert(payload));
    if (error) return fail(error);
    toast('Post saved'); setEdit(null); setDirty(false); await markChanged(); load();
  };
  const remove = async (r) => { if (!window.confirm(`Delete "${r.title}"?`)) return; const { error } = await sb.from('blog_posts').delete().eq('id', r.id); if (error) return fail(error); await markChanged(); load(); };

  if (rows === null) return <Loading />;
  if (edit) {
    return (
      <>
        <PageHeader title={edit.id ? 'Edit post' : 'New post'} actions={<><Btn onClick={() => { if (!dirty || window.confirm('Discard changes?')) { setEdit(null); setDirty(false); } }}>← Back</Btn><Btn variant="primary" onClick={save}>Save post</Btn></>} />
        <Card>
          <div className="a-grid2"><Text label="Title" value={edit.title} onChange={(v) => set({ title: v })} /><Text label="Web address (slug)" value={edit.slug} onChange={(v) => set({ slug: slugify(v) })} /></div>
          <Text label="Category" value={edit.category} onChange={(v) => set({ category: v })} />
          <Area label="Short summary" rows={3} value={edit.excerpt} onChange={(v) => set({ excerpt: v })} />
          <Area label="Article text (blank line = new paragraph)" rows={14} value={edit.content} onChange={(v) => set({ content: v })} />
          <ImageField label="Cover image" value={edit.cover_image} onChange={(v) => set({ cover_image: v })} />
          <Text label="Cover image description (SEO)" value={edit.cover_alt} onChange={(v) => set({ cover_alt: v })} />
          <Toggle label="Published" checked={edit.published} onChange={(v) => set({ published: v })} />
          <p className="a-muted a-small">Note: blog posts are stored and ready, but your website does not have public blog pages yet.</p>
        </Card>
      </>
    );
  }
  return (
    <>
      <PageHeader title="Blog" actions={<Btn variant="primary" onClick={() => setEdit(blank())}>+ New post</Btn>} />
      {rows.length === 0 ? <Empty title="No posts yet" /> : (
        <Card>{rows.map((r) => (
          <div className="a-row" key={r.id}>
            <div className="a-row__main"><strong>{r.title}</strong> <span className={`a-pill ${r.published ? 'a-pill--green' : ''}`}>{r.published ? 'Published' : 'Draft'}</span><div className="a-muted a-small">{r.category}</div></div>
            <div className="a-actions"><Btn small variant="primary" onClick={() => setEdit({ ...blank(), ...r })}>Edit</Btn><Btn small variant="danger" onClick={() => remove(r)}>Delete</Btn></div>
          </div>
        ))}</Card>
      )}
    </>
  );
}
