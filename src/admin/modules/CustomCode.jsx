import React, { useEffect, useState } from 'react';
import { loadSettingsDoc, saveSettingsPatch } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Area, Loading, useUnsavedGuard } from '../ui';
import { cleanCustomCss } from '../../lib/theme';

const EXAMPLE = `/* Example: make all section headings bigger */
h2 { font-size: 2.2rem; }

/* Example: round the buttons fully */
.btn { border-radius: 999px; }`;

export default function CustomCode() {
  const { toast, fail, markChanged, go } = useAdmin();
  const [css, setCss] = useState(null);
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);
  useEffect(() => { loadSettingsDoc().then((s) => setCss(s.custom_css || '')).catch((e) => { fail(e); setCss(''); }); }, [fail]);
  if (css === null) return <Loading />;
  const cleaned = cleanCustomCss(css);
  const stripped = cleaned.trim() !== css.trim();
  const save = async () => { try { await saveSettingsPatch({ custom_css: css }); setDirty(false); toast('Custom CSS saved. Press Publish to make it live.'); markChanged(); } catch (e) { fail(e); } };
  return (
    <>
      <PageHeader title="Custom Code" subtitle="Extra CSS for the whole website." actions={<Btn variant="primary" onClick={save}>Save CSS</Btn>} />
      <Card title="Global CSS">
        <Area mono rows={18} value={css} onChange={(v) => { setCss(v); setDirty(true); }} placeholder={EXAMPLE} hint="Applied on every page. Check with “Preview draft” before publishing." />
        {stripped && <p style={{ color: 'var(--a-red)' }}>Some unsafe parts (like @import, javascript: or &lt;style&gt; tags) will be removed automatically when the site loads.</p>}
        <p className="a-muted a-small">If something looks broken, empty this box and save — the original design comes back.</p>
      </Card>
      <Card title="Custom HTML blocks">
        <p>To add your own HTML (a badge, an embed-free info box, formatted text), open any page → <strong>Add section → Custom HTML</strong>.</p>
        <p className="a-muted">For safety, scripts, iframes, forms and inline &lt;style&gt; are removed. This editor changes CSS and HTML only — it cannot edit the React source files of the website.</p>
        <Btn onClick={() => go('pages')}>Go to Pages</Btn>
      </Card>
    </>
  );
}
