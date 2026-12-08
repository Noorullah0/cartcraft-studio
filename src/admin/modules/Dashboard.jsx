import React, { useEffect, useState } from 'react';
import { sb, loadSettingsDoc } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Loading } from '../ui';

const count = async (q) => { const r = await q; return r.count || 0; };

export default function Dashboard() {
  const { go, status, session } = useAdmin();
  const [d, setD] = useState(null);

  useEffect(() => {
    (async () => {
      const head = { count: 'exact', head: true };
      const [newInq, newAud, newMsg, pages, projects, draftProj, settings, recent, follow] = await Promise.all([
        count(sb.from('inquiries').select('id', head).eq('is_read', false)),
        count(sb.from('store_audits').select('id', head).eq('is_read', false)),
        count(sb.from('contact_messages').select('id', head).eq('is_read', false)),
        count(sb.from('site_pages').select('slug', head)),
        count(sb.from('portfolio_projects').select('id', head)),
        count(sb.from('portfolio_projects').select('id', head).eq('published', false)),
        loadSettingsDoc().catch(() => null),
        sb.from('inquiries').select('id,full_name,email,package_selected,status,created_at,is_read').order('created_at', { ascending: false }).limit(5),
        sb.from('inquiries').select('id,full_name,follow_up_date').not('follow_up_date', 'is', null).lte('follow_up_date', new Date().toISOString().slice(0, 10)).limit(5)
      ]);
      const withImg = await count(sb.from('portfolio_projects').select('id', head).neq('image_url', ''));
      setD({ newInq, newAud, newMsg, pages, projects, draftProj, settings, recent: recent.data || [], follow: follow.data || [], withImg });
    })();
  }, []);

  if (!d) return <Loading />;
  const s = d.settings || {};
  const todo = [
    [!!s.logo_url, 'Upload your logo', 'headerfooter'],
    [!!s.favicon_url, 'Upload a favicon', 'headerfooter'],
    [!!s.whatsapp_number, 'Add your WhatsApp number (optional)', 'settings'],
    [d.pages > 0, 'Load pages into the editor', 'pages'],
    [d.projects > 0 && d.withImg > 0, 'Add a portfolio project with images', 'portfolio'],
    [!!status.live, 'Publish your site at least once', null]
  ];
  const open = todo.filter((t) => !t[0]);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome, ${session?.user?.email || ''}`} />
      <div className="a-stats">
        <button type="button" className="a-stat" onClick={() => go('leads', { kind: 'inquiries' })}><b>{d.newInq}</b>New project inquiries</button>
        <button type="button" className="a-stat" onClick={() => go('leads', { kind: 'store_audits' })}><b>{d.newAud}</b>New audit requests</button>
        <button type="button" className="a-stat" onClick={() => go('leads', { kind: 'contact_messages' })}><b>{d.newMsg}</b>New messages</button>
        <button type="button" className="a-stat" onClick={() => go('pages')}><b>{d.pages}</b>Pages</button>
        <button type="button" className="a-stat" onClick={() => go('portfolio')}><b>{d.projects}</b>Portfolio ({d.draftProj} draft)</button>
      </div>
      <div className="a-grid2">
        <Card title="Publish status">
          <p>{!status.migrated ? 'Database setup is not finished (see SETUP_GUIDE.md, step 2).' : !status.live ? 'Your editor changes are not public yet. Press Publish.' : status.dirty ? 'You have unpublished changes. Check “Preview draft”, then Publish.' : `Everything is live. Last published ${new Date(status.live.published_at).toLocaleString()}.`}</p>
        </Card>
        <Card title={open.length ? `To do (${open.length})` : 'Setup checklist'}>
          {open.length === 0 ? <p>All set. 🎉</p> : open.map(([, label, to]) => <div className="a-row" key={label}><span>{label}</span>{to && <Btn small onClick={() => go(to)}>Open</Btn>}</div>)}
        </Card>
      </div>
      {d.follow.length > 0 && <Card title="Follow-ups due">{d.follow.map((f) => <div className="a-row" key={f.id}><span>{f.full_name}</span><span className="a-muted">{f.follow_up_date}</span></div>)}</Card>}
      <Card title="Latest project inquiries" actions={<Btn small onClick={() => go('leads')}>See all</Btn>}>
        {d.recent.length === 0 ? <p className="a-muted">No inquiries yet.</p> : d.recent.map((r) => (
          <div className="a-row" key={r.id}><div className="a-row__main"><strong>{r.full_name}</strong> {r.is_read === false && <span className="a-pill a-pill--gold">new</span>}<div className="a-muted a-small">{r.package_selected || r.email}</div></div><span className="a-pill">{r.status}</span></div>
        ))}
      </Card>
    </>
  );
}
