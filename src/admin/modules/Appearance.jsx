import React, { useEffect, useState } from 'react';
import { loadSettingsDoc, saveSettingsPatch } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, ColorField, SelectField, NumberField, Loading, useUnsavedGuard } from '../ui';
import { DEFAULT_THEME, HEADING_FONTS, BODY_FONTS } from '../../lib/theme';

export default function Appearance() {
  const { toast, fail, markChanged } = useAdmin();
  const [theme, setTheme] = useState(null);
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);

  useEffect(() => { loadSettingsDoc().then((s) => setTheme({ ...DEFAULT_THEME, ...s.theme })).catch((e) => { fail(e); setTheme({ ...DEFAULT_THEME }); }); }, [fail]);
  if (!theme) return <Loading />;
  const set = (k, v) => { setTheme((t) => ({ ...t, [k]: v })); setDirty(true); };

  const save = async () => {
    try { await saveSettingsPatch({ theme }); setDirty(false); toast('Theme saved. Press Publish to make it live.'); markChanged(); } catch (e) { fail(e); }
  };
  const reset = () => { if (window.confirm('Go back to the original CartCraft look?')) { setTheme({ ...DEFAULT_THEME }); setDirty(true); } };

  const fonts = (list) => list.map((f) => ({ value: f.name, label: f.name }));
  const headFamily = `'${theme.heading_font}', Georgia, serif`;
  const bodyFamily = `'${theme.body_font}', sans-serif`;
  const gf = [theme.heading_font, theme.body_font].filter((v, i, a) => a.indexOf(v) === i).map((n) => `family=${n.replace(/ /g, '+')}:wght@400;600;700`).join('&');

  return (
    <>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?${gf}&display=swap`} />
      <PageHeader title="Theme & Colors" subtitle="Change the look of the whole website from here. Nothing is public until you press Publish." actions={<><Btn onClick={reset}>Reset to original</Btn><Btn variant="primary" onClick={save}>Save theme</Btn></>} />
      <div className="a-split">
        <div>
          <Card title="Fonts">
            <div className="a-grid2">
              <SelectField label="Heading font" value={theme.heading_font} onChange={(v) => set('heading_font', v)} options={fonts(HEADING_FONTS)} />
              <SelectField label="Body font" value={theme.body_font} onChange={(v) => set('body_font', v)} options={fonts(BODY_FONTS)} />
            </div>
          </Card>
          <Card title="Colors">
            <div className="a-grid2">
              <ColorField label="Primary (brand / headings)" value={theme.primary} onChange={(v) => set('primary', v)} />
              <ColorField label="Accent (gold details)" value={theme.accent} onChange={(v) => set('accent', v)} />
              <ColorField label="Page background" value={theme.background} onChange={(v) => set('background', v)} />
              <ColorField label="Text color" value={theme.text} onChange={(v) => set('text', v)} />
              <ColorField label="Button background" value={theme.button_bg} onChange={(v) => set('button_bg', v)} />
              <ColorField label="Button text" value={theme.button_text} onChange={(v) => set('button_text', v)} />
            </div>
          </Card>
          <Card title="Shape & spacing">
            <div className="a-grid3">
              <NumberField label="Corner roundness (px)" min={0} max={32} value={theme.radius} onChange={(v) => set('radius', v)} />
              <NumberField label="Page width (px)" min={960} max={1600} value={theme.container_max} onChange={(v) => set('container_max', v)} />
              <NumberField label="Space between sections (px)" min={32} max={160} value={theme.section_space} onChange={(v) => set('section_space', v)} />
            </div>
          </Card>
        </div>
        <Card title="Live preview" className="a-sticky">
          <div className="a-preview" style={{ '--pv-bg': theme.background, '--pv-text': theme.text, fontFamily: bodyFamily, borderRadius: theme.radius }}>
            <small style={{ color: theme.accent, letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 700 }}>Shopify experts</small>
            <h3 style={{ fontFamily: headFamily, color: theme.primary }}>We build stores that grow brands</h3>
            <p>This is how body text will look. Clean, readable and on-brand.</p>
            <span className="a-preview__btn" style={{ background: theme.button_bg, color: theme.button_text, borderRadius: theme.radius }}>Get Free Audit</span>
          </div>
          <p className="a-muted a-small">Colors with low contrast are hard to read. Keep text dark on light backgrounds.</p>
        </Card>
      </div>
    </>
  );
}
