import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Btn, SelectField, Text, Loading, Empty } from '../ui';
import { useAdmin } from '../lib/AdminContext';
import { FOLDERS, bytes, deleteAsset, importExisting, listAssets, uploadImage } from '../lib/media';
import { sb } from '../lib/api';

// Shared by the Media page and the "Choose from Media" popup.
export default function MediaLibraryCore({ picking, multiple, onPick }) {
  const { toast, fail } = useAdmin();
  const [assets, setAssets] = useState(null);
  const [folder, setFolder] = useState('all');
  const [q, setQ] = useState('');
  const [upFolder, setUpFolder] = useState('general');
  const [busy, setBusy] = useState('');
  const [sel, setSel] = useState([]);
  const [over, setOver] = useState(false);
  const input = useRef(null);

  const load = useCallback(async () => {
    try { setAssets(await listAssets()); } catch (e) { setAssets([]); fail(e); }
  }, [fail]);
  useEffect(() => { load(); }, [load]);

  const upload = async (files) => {
    const list = [...files];
    if (!list.length) return;
    const done = [];
    for (let i = 0; i < list.length; i += 1) {
      setBusy(`Uploading ${i + 1} of ${list.length}…`);
      try { done.push(await uploadImage(list[i], upFolder)); } catch (e) { fail(e); }
    }
    setBusy('');
    if (done.length) {
      toast(`${done.length} image(s) uploaded`);
      await load();
      if (picking && done.length) setSel((s) => (multiple ? [...s, ...done.map((d) => d.url)] : [done[0].url]));
    }
  };

  const toggle = (url) => setSel((s) => (multiple ? (s.includes(url) ? s.filter((x) => x !== url) : [...s, url]) : [url]));

  const saveAlt = async (a, alt) => {
    const { error } = await sb.from('media_assets').update({ alt }).eq('id', a.id);
    if (error) return fail(error);
    setAssets((list) => list.map((x) => (x.id === a.id ? { ...x, alt } : x)));
    toast('Description saved');
  };
  const remove = async (a) => {
    if (!window.confirm(`Delete ${a.name}? This cannot be undone.`)) return;
    try { await deleteAsset(a); toast('Deleted'); setSel((s) => s.filter((u) => u !== a.url)); load(); }
    catch (e) { e.inUse ? window.alert(e.message) : fail(e); }
  };
  const replace = async (a, file) => {
    if (!file) return;
    const { error } = await sb.storage.from('cms-media').upload(a.path, file, { upsert: true, contentType: file.type, cacheControl: '60' });
    if (error) return fail(error);
    toast('Image replaced (everywhere it is used). Hard-refresh to see it.');
    load();
  };
  const doImport = async () => {
    setBusy('Scanning storage…');
    try { const n = await importExisting(); toast(n ? `${n} existing image(s) added` : 'Nothing new to import'); await load(); } catch (e) { fail(e); }
    setBusy('');
  };

  const shown = (assets || []).filter((a) => (folder === 'all' || a.folder === folder) && (!q || `${a.name} ${a.alt}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <div
        className={`a-drop ${over ? 'a-drop--over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
      >
        <p style={{ margin: '0 0 8px' }}><strong>Drag images here</strong> or choose files. Big photos are shrunk automatically.</p>
        <div className="a-actions" style={{ justifyContent: 'center' }}>
          <select className="a-input" style={{ width: 'auto' }} value={upFolder} onChange={(e) => setUpFolder(e.target.value)} aria-label="Upload folder">
            {FOLDERS.map((f) => <option key={f} value={f}>Folder: {f}</option>)}
          </select>
          <Btn variant="primary" onClick={() => input.current?.click()} disabled={!!busy}>Choose images</Btn>
          <Btn onClick={doImport} disabled={!!busy}>Import old uploads</Btn>
        </div>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
        {busy && <p className="a-muted" style={{ marginBottom: 0 }}>{busy}</p>}
      </div>

      <div className="a-grid2">
        <SelectField label="Folder" value={folder} onChange={setFolder} options={[{ value: 'all', label: 'All folders' }, ...FOLDERS]} />
        <Text label="Search" value={q} onChange={setQ} placeholder="file name or description" />
      </div>

      {assets === null ? <Loading /> : shown.length === 0 ? (
        <Empty title="No images yet" text="Upload your first image above." />
      ) : (
        <div className="a-mediagrid">
          {shown.map((a) => (
            <div key={a.id}>
              <button type="button" className={`a-media ${sel.includes(a.url) ? 'a-media--on' : ''}`} style={{ width: '100%' }} onClick={() => (picking ? toggle(a.url) : toggle(a.url))}>
                <img src={a.url} alt={a.alt || ''} loading="lazy" />
                <div className="a-media__name">{a.name}<br />{a.folder} · {bytes(a.size_bytes)}</div>
              </button>
              {!picking && sel.includes(a.url) && (
                <div className="a-card" style={{ padding: 8, marginTop: 6 }}>
                  <input className="a-input" defaultValue={a.alt} placeholder="Description (for SEO)" onBlur={(e) => e.target.value !== a.alt && saveAlt(a, e.target.value)} />
                  <div className="a-actions" style={{ marginTop: 6 }}>
                    <Btn small onClick={() => { navigator.clipboard?.writeText(a.url); toast('Link copied'); }}>Copy link</Btn>
                    <label className="a-btn a-btn--sm" style={{ cursor: 'pointer' }}>Replace<input type="file" accept="image/*" hidden onChange={(e) => replace(a, e.target.files[0])} /></label>
                    <Btn small variant="danger" onClick={() => remove(a)}>Delete</Btn>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {picking && (
        <div className="a-actions" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
          <Btn variant="primary" disabled={!sel.length} onClick={() => onPick(sel)}>Use {sel.length || ''} selected</Btn>
        </div>
      )}
    </div>
  );
}
