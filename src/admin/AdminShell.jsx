import React, { Suspense, lazy, useState } from 'react';
import { AdminProvider, useAdmin } from './lib/AdminContext';
import { publishSite } from './lib/api';
import { Btn, Loading } from './ui';
import MediaPicker from './modules/MediaPicker';
import './admin.css';

const M = {
  dashboard: lazy(() => import('./modules/Dashboard')),
  pages: lazy(() => import('./modules/Pages')),
  builder: lazy(() => import('./modules/SectionBuilder')),
  portfolio: lazy(() => import('./modules/Portfolio')),
  media: lazy(() => import('./modules/Media')),
  appearance: lazy(() => import('./modules/Appearance')),
  headerfooter: lazy(() => import('./modules/HeaderFooter')),
  code: lazy(() => import('./modules/CustomCode')),
  leads: lazy(() => import('./modules/Leads')),
  blog: lazy(() => import('./modules/Blog')),
  reviews: lazy(() => import('./modules/Reviews')),
  seo: lazy(() => import('./modules/Seo')),
  settings: lazy(() => import('./modules/Settings'))
};

const NAV = [
  { group: 'Overview', items: [['dashboard', 'Dashboard', '▦']] },
  { group: 'Website', items: [['pages', 'Pages & Sections', '☰'], ['portfolio', 'Portfolio', '◫'], ['media', 'Media Library', '▣'], ['blog', 'Blog', '✎'], ['reviews', 'Reviews', '★']] },
  { group: 'Design', items: [['appearance', 'Theme & Colors', '◐'], ['headerfooter', 'Header & Footer', '▤'], ['code', 'Custom Code', '</>']] },
  { group: 'Business', items: [['leads', 'Leads & Inquiries', '✉'], ['seo', 'SEO', '⌕'], ['settings', 'Settings & Backup', '⚙']] }
];

function PublishBar() {
  const { status, refreshStatus, toast, fail, go } = useAdmin();
  const [busy, setBusy] = useState(false);

  const publish = async () => {
    const note = window.prompt('Optional note for this version (e.g. "New homepage text"):', '');
    if (note === null) return;
    setBusy(true);
    try {
      await publishSite(note);
      toast('Published! Your live website is updated.');
      await refreshStatus();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  let label = 'All changes published';
  let tone = 'ok';
  if (!status.migrated) { label = 'Database setup (migration_v2.sql) not run yet'; tone = 'warn'; }
  else if (!status.live) { label = 'Nothing published yet'; tone = 'warn'; }
  else if (status.dirty) { label = 'You have unpublished changes'; tone = 'warn'; }

  return (
    <div className="a-publishbar">
      <span className={`a-dot a-dot--${tone}`} />
      <span className="a-publishbar__label">{status.loading ? 'Checking…' : label}</span>
      <div className="a-actions">
        <a className="a-btn a-btn--sm" href="/?preview=draft" target="_blank" rel="noopener noreferrer">Preview draft</a>
        <a className="a-btn a-btn--sm" href="/" target="_blank" rel="noopener noreferrer">View live site</a>
        {status.migrated && <Btn small onClick={() => go('settings', { tab: 'history' })}>History</Btn>}
        <Btn small variant="primary" disabled={busy || !status.migrated} onClick={publish}>{busy ? 'Publishing…' : 'Publish'}</Btn>
      </div>
    </div>
  );
}

function Toasts() {
  const { toasts } = useAdmin();
  return (
    <div className="a-toasts" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className={`a-toast a-toast--${t.type}`}>{t.message}</div>)}
    </div>
  );
}

function Inner() {
  const { view, go, session, onSignOut, picker, status } = useAdmin();
  const [menu, setMenu] = useState(false);
  const Comp = M[view.name] || M.dashboard;
  const active = view.name === 'builder' ? 'pages' : view.name;

  return (
    <div className="a-app">
      <aside className={`a-side ${menu ? 'a-side--open' : ''}`}>
        <div className="a-brand">CartCraft <span>Admin</span></div>
        <nav>
          {NAV.map((g) => (
            <div key={g.group} className="a-navgroup">
              <div className="a-navtitle">{g.group}</div>
              {g.items.map(([k, label, icon]) => (
                <button key={k} type="button" className={`a-navitem ${active === k ? 'a-navitem--on' : ''}`} onClick={() => { go(k); setMenu(false); }}>
                  <span className="a-navicon" aria-hidden>{icon}</span>{label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="a-side__foot">
          <div className="a-muted a-small">{session?.user?.email}</div>
          <Btn small onClick={onSignOut}>Sign out</Btn>
        </div>
      </aside>
      <div className="a-main">
        <header className="a-top">
          <button type="button" className="a-burger" onClick={() => setMenu((m) => !m)} aria-label="Menu">☰</button>
          <PublishBar />
        </header>
        {!status.migrated && !status.loading && (
          <div className="a-banner">
            One-time setup needed: open Supabase → SQL Editor and run <code>supabase/migration_v2.sql</code>. Steps are in SETUP_GUIDE.md.
          </div>
        )}
        <main className="a-content">
          <Suspense fallback={<Loading />}>
            <Comp key={JSON.stringify(view)} {...view} />
          </Suspense>
        </main>
      </div>
      {picker && <MediaPicker />}
      <Toasts />
    </div>
  );
}

export default function AdminShell({ session, onSignOut }) {
  return (
    <AdminProvider session={session} onSignOut={onSignOut}>
      <Inner />
    </AdminProvider>
  );
}
