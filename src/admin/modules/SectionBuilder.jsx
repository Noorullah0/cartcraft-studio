import React, { useCallback, useEffect, useState } from 'react';
import { sb, nowIso, uid } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Toggle, ColorField, SelectField, NumberField, Loading, Empty } from '../ui';
import FieldRenderer from '../FieldRenderer';
import { SECTION_TYPES, SECTION_GROUPS, newSection } from '../sectionSchemas';

function StyleEditor({ value, onChange }) {
  const s = value || {};
  const set = (k, v) => onChange({ ...s, [k]: v });
  return (
    <div className="a-grid2">
      <ColorField label="Background color" value={s.bg} onChange={(v) => set('bg', v)} allowClear />
      <ColorField label="Text color" value={s.text} onChange={(v) => set('text', v)} allowClear fallback="#1a2420" />
      <NumberField label="Space above (px)" min={0} max={300} value={s.pad_top} onChange={(v) => set('pad_top', v)} hint="Empty = default" />
      <NumberField label="Space below (px)" min={0} max={300} value={s.pad_bottom} onChange={(v) => set('pad_bottom', v)} hint="Empty = default" />
      <SelectField label="Text alignment" value={s.align || ''} onChange={(v) => set('align', v)} options={[{ value: '', label: 'Default' }, { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }]} />
      <Text label="Anchor ID (for #links)" value={s.anchor} onChange={(v) => set('anchor', v.toLowerCase().replace(/[^a-z0-9-]/g, ''))} hint="e.g. pricing → link to /#pricing" />
      <Toggle label="Hide on desktop" checked={s.hide_desktop} onChange={(v) => set('hide_desktop', v)} />
      <Toggle label="Hide on mobile" checked={s.hide_mobile} onChange={(v) => set('hide_mobile', v)} />
    </div>
  );
}

function SectionEditor({ sec, onSave, onClose }) {
  const [draft, setDraft] = useState(sec);
  const [tab, setTab] = useState('content');
  const def = SECTION_TYPES[sec.section_type];
  return (
    <div className="a-secedit">
      <div className="a-tabs">
        {[['content', 'Content'], ['style', 'Style & visibility']].map(([k, l]) => (
          <button key={k} type="button" className={`a-tab ${tab === k ? 'a-tab--on' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'content' ? (
        <>
          <Text label="Section heading" value={draft.title} onChange={(v) => setDraft({ ...draft, title: v })} />
          <Text label="Section sub-heading" value={draft.subtitle} onChange={(v) => setDraft({ ...draft, subtitle: v })} />
          {def?.note && <p className="a-muted a-small">{def.note}</p>}
          {def ? <FieldRenderer fields={def.fields} value={draft.content} onChange={(c) => setDraft({ ...draft, content: c })} /> : <p className="a-muted">Unknown section type "{sec.section_type}" — only heading can be edited.</p>}
        </>
      ) : (
        <StyleEditor value={draft.style} onChange={(st) => setDraft({ ...draft, style: st })} />
      )}
      <div className="a-actions"><Btn variant="primary" onClick={() => onSave(draft)}>Save section</Btn><Btn onClick={onClose}>Close</Btn></div>
    </div>
  );
}

export default function SectionBuilder({ slug }) {
  const { go, toast, fail, markChanged } = useAdmin();
  const [page, setPage] = useState(null);
  const [secs, setSecs] = useState(null);
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    const [p, s] = await Promise.all([
      sb.from('site_pages').select('*').eq('slug', slug).maybeSingle(),
      sb.from('site_sections').select('*').eq('page_slug', slug).order('sort_order', { ascending: true })
    ]);
    if (p.error || s.error) { fail(p.error || s.error); setSecs([]); return; }
    setPage(p.data); setSecs(s.data || []);
  }, [slug, fail]);
  useEffect(() => { load(); }, [load]);

  const writeOrder = async (list) => {
    const rows = list.map((s, i) => ({ ...s, sort_order: (i + 1) * 10, updated_at: nowIso() }));
    setSecs(rows);
    const { error } = await sb.from('site_sections').upsert(rows, { onConflict: 'id' });
    if (error) { fail(error); load(); return false; }
    await markChanged(); return true;
  };

  const save = async (d) => {
    const { error } = await sb.from('site_sections').update({ title: d.title, subtitle: d.subtitle, content: d.content, style: d.style || {}, updated_at: nowIso() }).eq('id', d.id);
    if (error) return fail(error);
    setSecs((l) => l.map((x) => (x.id === d.id ? { ...x, ...d } : x)));
    toast('Section saved (publish to make it live)'); markChanged();
  };
  const toggle = async (s) => {
    const { error } = await sb.from('site_sections').update({ enabled: !s.enabled, updated_at: nowIso() }).eq('id', s.id);
    if (error) return fail(error);
    setSecs((l) => l.map((x) => (x.id === s.id ? { ...x, enabled: !s.enabled } : x))); markChanged();
  };
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= secs.length) return; const n = [...secs]; [n[i], n[j]] = [n[j], n[i]]; writeOrder(n); };
  const remove = async (s) => {
    if (!window.confirm(`Delete section "${s.title || SECTION_TYPES[s.section_type]?.label || s.section_type}"?`)) return;
    const { error } = await sb.from('site_sections').delete().eq('id', s.id);
    if (error) return fail(error);
    setSecs((l) => l.filter((x) => x.id !== s.id)); markChanged(); toast('Section deleted');
  };
  const duplicate = async (s, i) => {
    const copy = { ...s, id: uid(`sec-${slug}`), title: s.title ? `${s.title} (copy)` : s.title };
    const n = [...secs]; n.splice(i + 1, 0, copy);
    const rows = n.map((x, k) => ({ ...x, sort_order: (k + 1) * 10, updated_at: nowIso() }));
    const { error } = await sb.from('site_sections').upsert(rows, { onConflict: 'id' });
    if (error) return fail(error);
    setSecs(rows); markChanged(); toast('Section duplicated');
  };
  const add = async (type) => {
    const sec = newSection(type, slug, (secs.length + 1) * 10);
    const { error } = await sb.from('site_sections').insert({ ...sec, updated_at: nowIso() });
    if (error) return fail(error);
    setSecs((l) => [...l, sec]); setOpen(sec.id); setAdding(false); markChanged();
  };

  if (secs === null) return <Loading />;
  if (!page) return <Empty title="Page not found" action={<Btn onClick={() => go('pages')}>Back to pages</Btn>} />;

  return (
    <>
      <PageHeader
        title={`Sections — ${page.title}`}
        subtitle='Use ↑ ↓ to reorder. Hide turns a section off without deleting it.'
        actions={<><Btn onClick={() => go('pages')}>← All pages</Btn><Btn variant="primary" onClick={() => setAdding((a) => !a)}>+ Add section</Btn></>}
      />
      {adding && (
        <Card title="Choose a section type">
          {SECTION_GROUPS.map((g) => (
            <div key={g} style={{ marginBottom: 10 }}>
              <div className="a-navtitle" style={{ color: 'var(--a-mute)', padding: '0 0 6px' }}>{g}</div>
              <div className="a-actions">{Object.entries(SECTION_TYPES).filter(([, d]) => d.group === g).map(([k, d]) => <Btn key={k} small onClick={() => add(k)}>{d.label}</Btn>)}</div>
            </div>
          ))}
        </Card>
      )}
      {secs.length === 0 && <Empty title="This page has no sections" text="Add your first section above. (If you expected the default content, go to Pages → Load default pages & sections.)" />}
      {secs.map((s, i) => (
        <div key={s.id}>
          <div className={`a-secitem ${open === s.id ? 'a-secitem--open' : ''} ${s.enabled === false ? 'a-secitem--off' : ''}`}>
            <div className="a-secitem__t">
              <strong>{s.title || '(no heading)'}</strong>
              <small>{SECTION_TYPES[s.section_type]?.label || s.section_type}{s.enabled === false ? ' · hidden' : ''}{s.style?.hide_mobile ? ' · hidden on mobile' : ''}{s.style?.hide_desktop ? ' · hidden on desktop' : ''}</small>
            </div>
            <div className="a-actions">
              <Btn small onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</Btn>
              <Btn small onClick={() => move(i, 1)} disabled={i === secs.length - 1} aria-label="Move down">↓</Btn>
              <Btn small onClick={() => toggle(s)}>{s.enabled === false ? 'Show' : 'Hide'}</Btn>
              <Btn small variant="primary" onClick={() => setOpen(open === s.id ? null : s.id)}>{open === s.id ? 'Close' : 'Edit'}</Btn>
              <Btn small onClick={() => duplicate(s, i)}>Duplicate</Btn>
              <Btn small variant="danger" onClick={() => remove(s)}>Delete</Btn>
            </div>
          </div>
          {open === s.id && <SectionEditor key={s.id} sec={s} onSave={save} onClose={() => setOpen(null)} />}
        </div>
      ))}
    </>
  );
}
