import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sb, loadSettingsDoc, saveSettingsPatch, downloadFile, nowIso } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, Tabs, Loading, Empty, useUnsavedGuard } from '../ui';

const BACKUP_TABLES = ['site_settings', 'site_pages', 'site_sections', 'portfolio_projects', 'blog_posts', 'reviews', 'inquiries', 'store_audits', 'contact_messages', 'media_assets'];
const RESTORE_ORDER = [['site_settings', 'id'], ['site_pages', 'slug'], ['site_sections', 'id'], ['portfolio_projects', 'id'], ['blog_posts', 'id'], ['reviews', 'id']];

function Business() {
  const { toast, fail, markChanged } = useAdmin();
  const [s, setS] = useState(null);
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);
  useEffect(() => { loadSettingsDoc().then(setS).catch(fail); }, [fail]);
  if (!s) return <Loading />;
  const set = (p) => { setS((x) => ({ ...x, ...p })); setDirty(true); };
  const save = async () => {
    const { brand_name, tagline, email, whatsapp_number, whatsapp_default_message, linkedin_url, location, experience_label } = s;
    try { await saveSettingsPatch({ brand_name, tagline, email, whatsapp_number, whatsapp_default_message, linkedin_url, location, experience_label }); setDirty(false); toast('Saved. Press Publish to make it live.'); markChanged(); } catch (e) { fail(e); }
  };
  return (
    <Card title="Business information" actions={<Btn variant="primary" onClick={save}>Save</Btn>}>
      <div className="a-grid2">
        <Text label="Brand name" value={s.brand_name} onChange={(v) => set({ brand_name: v })} />
        <Text label="Public email" value={s.email} onChange={(v) => set({ email: v })} />
        <Text label="Location" value={s.location} onChange={(v) => set({ location: v })} />
        <Text label="Experience label" value={s.experience_label} onChange={(v) => set({ experience_label: v })} hint="Keep this truthful" />
        <Text label="WhatsApp number" value={s.whatsapp_number} onChange={(v) => set({ whatsapp_number: v.replace(/[^\d+]/g, '') })} hint="With country code, e.g. 923001234567. Empty = no WhatsApp button." />
        <Text label="LinkedIn link" value={s.linkedin_url} onChange={(v) => set({ linkedin_url: v })} />
      </div>
      <Text label="Tagline" value={s.tagline} onChange={(v) => set({ tagline: v })} />
      <Area label="WhatsApp pre-filled message" rows={2} value={s.whatsapp_default_message} onChange={(v) => set({ whatsapp_default_message: v })} />
    </Card>
  );
}

function Backup() {
  const { toast, fail, markChanged } = useAdmin();
  const [busy, setBusy] = useState(false);
  const file = useRef(null);

  const exportAll = async () => {
    setBusy(true);
    try {
      const out = { app: 'cartcraft-studio', version: 2, exported_at: nowIso(), tables: {} };
      for (const t of BACKUP_TABLES) {
        const { data, error } = await sb.from(t).select('*');
        if (error) { out.tables[t] = { error: error.message }; continue; }
        out.tables[t] = data;
      }
      downloadFile(`cartcraft-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(out, null, 2), 'application/json');
      toast('Backup downloaded. Keep it somewhere safe (Google Drive).');
    } catch (e) { fail(e); }
    setBusy(false);
  };

  const importFile = async (f) => {
    if (!f) return;
    let json;
    try { json = JSON.parse(await f.text()); } catch { return toast('This file is not a valid backup', 'error'); }
    if (json.app !== 'cartcraft-studio' || !json.tables) return toast('This is not a CartCraft backup file', 'error');
    if (!window.confirm('Restore content from this backup? Pages, sections, portfolio, blog, reviews and settings in the file will overwrite items with the same ID. Nothing else is deleted. Leads are not touched.')) return;
    setBusy(true);
    try {
      for (const [t, key] of RESTORE_ORDER) {
        const rows = json.tables[t];
        if (!Array.isArray(rows) || !rows.length) continue;
        const { error } = await sb.from(t).upsert(rows, { onConflict: key });
        if (error) throw new Error(`${t}: ${error.message}`);
      }
      toast('Content restored into the editor. Check Preview, then Publish.'); await markChanged();
    } catch (e) { fail(e); }
    setBusy(false);
  };

  return (
    <Card title="Backup & restore">
      <p>Supabase Free has no automatic backups. Download a backup before big changes and at least once a week.</p>
      <div className="a-actions">
        <Btn variant="primary" disabled={busy} onClick={exportAll}>{busy ? 'Working…' : 'Download full backup (.json)'}</Btn>
        <Btn disabled={busy} onClick={() => file.current?.click()}>Restore from backup file</Btn>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { importFile(e.target.files[0]); e.target.value = ''; }} />
      </div>
      <p className="a-muted a-small">The backup contains your leads (private data) — do not share the file publicly. Uploaded image files are stored in Supabase Storage and are not inside this file.</p>
    </Card>
  );
}

function History() {
  const { toast, fail, refreshStatus } = useAdmin();
  const [rows, setRows] = useState(null);
  const load = useCallback(async () => {
    const { data, error } = await sb.from('site_snapshots').select('id,published_at,note,is_live').order('published_at', { ascending: false }).limit(30);
    if (error) fail(error);
    setRows(data || []);
  }, [fail]);
  useEffect(() => { load(); }, [load]);
  const restore = async (r) => {
    if (!window.confirm('Make this older version live again? Your editor drafts stay as they are, so you can still continue editing and publish later.')) return;
    const { error } = await sb.rpc('restore_snapshot', { p_id: r.id });
    if (error) return fail(error);
    toast('Old version is live again'); load(); refreshStatus();
  };
  if (rows === null) return <Loading />;
  return (
    <Card title="Published versions (last 30)">
      {rows.length === 0 ? <Empty title="No versions yet" text="Press Publish to create the first one." /> : rows.map((r) => (
        <div className="a-row" key={r.id}>
          <div className="a-row__main"><strong>{new Date(r.published_at).toLocaleString()}</strong> {r.is_live && <span className="a-pill a-pill--green">Live now</span>}<div className="a-muted a-small">{r.note || 'No note'}</div></div>
          {!r.is_live && <Btn small onClick={() => restore(r)}>Make live again</Btn>}
        </div>
      ))}
    </Card>
  );
}

export default function Settings({ tab: t }) {
  const [tab, setTab] = useState(t || 'business');
  return (
    <>
      <PageHeader title="Settings & Backup" />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'business', label: 'Business info' }, { value: 'history', label: 'Publish history' }, { value: 'backup', label: 'Backup' }]} />
      {tab === 'business' && <Business />}
      {tab === 'history' && <History />}
      {tab === 'backup' && <Backup />}
    </>
  );
}
