import React, { useEffect, useState } from 'react';
import { loadSettingsDoc, saveSettingsPatch, uid } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, ImageField, Toggle, Repeater, Tabs, Loading, useUnsavedGuard } from '../ui';

const link = () => ({ label: 'New link', path: '/' });

export default function HeaderFooter() {
  const { toast, fail, markChanged } = useAdmin();
  const [s, setS] = useState(null);
  const [tab, setTab] = useState('header');
  const [dirty, setDirty] = useState(false);
  useUnsavedGuard(dirty);
  useEffect(() => { loadSettingsDoc().then(setS).catch((e) => fail(e)); }, [fail]);
  if (!s) return <Loading />;
  const set = (patch) => { setS((x) => ({ ...x, ...patch })); setDirty(true); };
  const ann = s.announcement || {};

  const save = async () => {
    const patch = {
      logo_url: s.logo_url, favicon_url: s.favicon_url, header_cta_label: s.header_cta_label, header_cta_link: s.header_cta_link,
      nav_items: s.nav_items, footer_columns: s.footer_columns, footer_legal_links: s.footer_legal_links, copyright_text: s.copyright_text,
      announcement: s.announcement, header_sticky: s.header_sticky, footer_text: s.footer_text, footer_logo_url: s.footer_logo_url, social_links: s.social_links
    };
    try { await saveSettingsPatch(patch); setDirty(false); toast('Saved. Press Publish to make it live.'); markChanged(); } catch (e) { fail(e); }
  };

  return (
    <>
      <PageHeader title="Header & Footer" subtitle="Logo, menu, announcement bar, footer links and social icons." actions={<Btn variant="primary" onClick={save}>Save changes</Btn>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'header', label: 'Header & Logo' }, { value: 'menu', label: 'Menu' }, { value: 'footer', label: 'Footer' }, { value: 'social', label: 'Social links' }]} />

      {tab === 'header' && (
        <>
          <Card title="Logo & icon">
            <div className="a-grid2">
              <ImageField label="Header logo" value={s.logo_url} onChange={(v) => set({ logo_url: v })} hint="Your CartCraft logo (transparent PNG/SVG works best)" />
              <ImageField label="Favicon (browser tab icon)" value={s.favicon_url} onChange={(v) => set({ favicon_url: v })} />
            </div>
            <Toggle label="Keep header fixed at the top while scrolling" checked={s.header_sticky} onChange={(v) => set({ header_sticky: v })} />
          </Card>
          <Card title="Header button">
            <div className="a-grid2">
              <Text label="Button text" value={s.header_cta_label} onChange={(v) => set({ header_cta_label: v })} />
              <Text label="Button link" value={s.header_cta_link} onChange={(v) => set({ header_cta_link: v })} />
            </div>
          </Card>
          <Card title="Announcement bar">
            <Toggle label="Show announcement bar on top of every page" checked={ann.enabled} onChange={(v) => set({ announcement: { ...ann, enabled: v } })} />
            <Text label="Message" value={ann.text} onChange={(v) => set({ announcement: { ...ann, text: v } })} placeholder="e.g. Now booking new Shopify projects for January" />
            <div className="a-grid2">
              <Text label="Link text (optional)" value={ann.link_label} onChange={(v) => set({ announcement: { ...ann, link_label: v } })} />
              <Text label="Link address" value={ann.link} onChange={(v) => set({ announcement: { ...ann, link: v } })} />
            </div>
          </Card>
        </>
      )}

      {tab === 'menu' && (
        <Card title="Main menu">
          <Repeater
            label="Menu items" items={s.nav_items} onChange={(v) => set({ nav_items: v })} addLabel="Menu item"
            newItem={() => ({ id: uid('nav'), label: 'New page', path: '/' })} itemTitle={(it) => it.label}
            renderItem={(it, patch) => (
              <>
                <div className="a-grid2">
                  <Text label="Name" value={it.label} onChange={(v) => patch({ label: v })} />
                  <Text label="Link" value={it.path} onChange={(v) => patch({ path: v })} hint="/services or https://…" />
                </div>
                <Repeater label="Dropdown links (optional)" items={it.children} onChange={(v) => patch({ children: v })} addLabel="Dropdown link" newItem={link} itemTitle={(c) => c.label}
                  renderItem={(c, p2) => (<div className="a-grid2"><Text label="Name" value={c.label} onChange={(v) => p2({ label: v })} /><Text label="Link" value={c.path} onChange={(v) => p2({ path: v })} /></div>)} />
              </>
            )}
          />
        </Card>
      )}

      {tab === 'footer' && (
        <>
          <Card title="Footer branding">
            <ImageField label="Footer logo (optional)" value={s.footer_logo_url} onChange={(v) => set({ footer_logo_url: v })} />
            <Area label="Short text under logo (optional)" rows={3} value={s.footer_text} onChange={(v) => set({ footer_text: v })} />
            <Text label="Copyright text" value={s.copyright_text} onChange={(v) => set({ copyright_text: v })} />
          </Card>
          <Card title="Footer columns">
            <Repeater
              label="Columns" items={s.footer_columns} onChange={(v) => set({ footer_columns: v })} addLabel="Column" max={4}
              newItem={() => ({ id: uid('col'), heading: 'New column', links: [link()] })} itemTitle={(c) => c.heading}
              renderItem={(c, patch) => (
                <>
                  <Text label="Column heading" value={c.heading} onChange={(v) => patch({ heading: v })} />
                  <Repeater label="Links" items={c.links} onChange={(v) => patch({ links: v })} addLabel="Link" newItem={link} itemTitle={(l) => l.label}
                    renderItem={(l, p2) => (<div className="a-grid2"><Text label="Name" value={l.label} onChange={(v) => p2({ label: v })} /><Text label="Link" value={l.path} onChange={(v) => p2({ path: v })} /></div>)} />
                </>
              )}
            />
          </Card>
          <Card title="Legal links (bottom bar)">
            <Repeater label="Links" items={s.footer_legal_links} onChange={(v) => set({ footer_legal_links: v })} addLabel="Link" newItem={link} itemTitle={(l) => l.label}
              renderItem={(l, p2) => (<div className="a-grid2"><Text label="Name" value={l.label} onChange={(v) => p2({ label: v })} /><Text label="Link" value={l.path} onChange={(v) => p2({ path: v })} /></div>)} />
          </Card>
        </>
      )}

      {tab === 'social' && (
        <Card title="Social links">
          <p className="a-muted">Only add accounts you really have. If empty, the footer shows your LinkedIn link from Settings.</p>
          <Repeater label="Social links" items={s.social_links} onChange={(v) => set({ social_links: v })} addLabel="Social link" newItem={() => ({ label: 'LinkedIn', url: 'https://' })} itemTitle={(l) => l.label}
            renderItem={(l, p2) => (<div className="a-grid2"><Text label="Name" value={l.label} onChange={(v) => p2({ label: v })} /><Text label="Full link" value={l.url} onChange={(v) => p2({ url: v })} placeholder="https://…" /></div>)} />
        </Card>
      )}
    </>
  );
}
