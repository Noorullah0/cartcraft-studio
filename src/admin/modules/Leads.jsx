import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { sb, downloadFile, toCsv } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Tabs, Text, Area, SelectField, Loading, Empty } from '../ui';

const INQ_STATUS = ['New', 'Contacted', 'Discussion', 'Quote Sent', 'Negotiation', 'Project Confirmed', 'Completed', 'Not Interested'];
const SIMPLE_STATUS = ['New', 'Contacted', 'Closed'];
const KINDS = {
  inquiries: { label: 'Project inquiries', statuses: INQ_STATUS, cols: ['created_at', 'full_name', 'email', 'store_url', 'package_selected', 'budget_note', 'message', 'status', 'notes'], follow: true },
  store_audits: { label: 'Free audit requests', statuses: SIMPLE_STATUS, cols: ['created_at', 'full_name', 'email', 'store_url', 'main_goal', 'notes', 'status'] },
  contact_messages: { label: 'Contact messages', statuses: SIMPLE_STATUS, cols: ['created_at', 'full_name', 'email', 'subject', 'message', 'status', 'notes'] }
};
const fmt = (d) => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '');
const tone = (s) => (s === 'New' ? 'gold' : ['Project Confirmed', 'Completed', 'Closed'].includes(s) ? 'green' : s === 'Not Interested' ? 'red' : 'blue');

export default function Leads({ kind: initial }) {
  const { toast, fail } = useAdmin();
  const [kind, setKind] = useState(initial && KINDS[initial] ? initial : 'inquiries');
  const [data, setData] = useState({});
  const [q, setQ] = useState('');
  const [fStatus, setFStatus] = useState('all');
  const [unread, setUnread] = useState(false);
  const [open, setOpen] = useState(null);
  const [board, setBoard] = useState(false);

  const load = useCallback(async () => {
    const res = await Promise.all(Object.keys(KINDS).map((k) => sb.from(k).select('*').order('created_at', { ascending: false })));
    const next = {};
    Object.keys(KINDS).forEach((k, i) => { if (res[i].error) fail(res[i].error); next[k] = res[i].data || []; });
    setData(next);
  }, [fail]);
  useEffect(() => { load(); }, [load]);

  const cfg = KINDS[kind];
  const rows = useMemo(() => (data[kind] || []).filter((r) => {
    if (fStatus !== 'all' && r.status !== fStatus) return false;
    if (unread && r.is_read) return false;
    if (q && !JSON.stringify(r).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }), [data, kind, q, fStatus, unread]);

  const patch = async (r, p) => {
    const { error } = await sb.from(kind).update(p).eq('id', r.id);
    if (error) return fail(error);
    setData((d) => ({ ...d, [kind]: d[kind].map((x) => (x.id === r.id ? { ...x, ...p } : x)) }));
    setOpen((o) => (o && o.id === r.id ? { ...o, ...p } : o));
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete this ${cfg.label.toLowerCase().replace(/s$/, '')} from ${r.full_name || r.email}?`)) return;
    const { error } = await sb.from(kind).delete().eq('id', r.id);
    if (error) return fail(error);
    setData((d) => ({ ...d, [kind]: d[kind].filter((x) => x.id !== r.id) })); setOpen(null); toast('Deleted');
  };
  const view = (r) => { setOpen(r); if (r.is_read === false) patch(r, { is_read: true }); };
  const unreadCount = (k) => (data[k] || []).filter((r) => r.is_read === false).length;

  if (!data[kind]) return <Loading />;

  return (
    <>
      <PageHeader title="Leads & Inquiries" subtitle="Everything your website visitors send you." actions={<Btn onClick={() => downloadFile(`${kind}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows, cfg.cols), 'text/csv')}>Export CSV ({rows.length})</Btn>} />
      <Tabs value={kind} onChange={(k) => { setKind(k); setOpen(null); setFStatus('all'); setBoard(false); }} tabs={Object.entries(KINDS).map(([k, c]) => ({ value: k, label: c.label, badge: unreadCount(k) || null }))} />
      <div className="a-grid3" style={{ alignItems: 'end' }}>
        <Text label="Search" value={q} onChange={setQ} placeholder="name, email, store…" />
        <SelectField label="Status" value={fStatus} onChange={setFStatus} options={[{ value: 'all', label: 'All' }, ...cfg.statuses]} />
        <div className="a-actions" style={{ marginBottom: 12 }}>
          <Btn small variant={unread ? 'primary' : 'default'} onClick={() => setUnread(!unread)}>Unread only</Btn>
          {kind === 'inquiries' && <Btn small variant={board ? 'primary' : 'default'} onClick={() => setBoard(!board)}>Board view</Btn>}
        </div>
      </div>

      {open && (
        <Card title={open.full_name || open.email} actions={<Btn small onClick={() => setOpen(null)}>Close</Btn>}>
          <p><a href={`mailto:${open.email}`}>{open.email}</a> · <span className="a-muted">{fmt(open.created_at)}</span></p>
          {open.store_url && <p>Store: <a href={/^https?:\/\//i.test(open.store_url) ? open.store_url : `https://${open.store_url}`} target="_blank" rel="noopener noreferrer">{open.store_url}</a></p>}
          {open.package_selected && <p>Package: <strong>{open.package_selected}</strong> {open.budget_note && <>· Budget: {open.budget_note}</>}</p>}
          {open.subject && <p>Subject: <strong>{open.subject}</strong></p>}
          {open.main_goal && <p>Goal: {open.main_goal}</p>}
          {open.message && <p style={{ whiteSpace: 'pre-wrap', background: '#f6f3ee', padding: 12, borderRadius: 8 }}>{open.message}</p>}
          <div className="a-grid2">
            <SelectField label="Status" value={open.status} onChange={(v) => patch(open, { status: v })} options={cfg.statuses.includes(open.status) ? cfg.statuses : [open.status, ...cfg.statuses]} />
            {cfg.follow && <Text label="Follow-up date" type="date" value={open.follow_up_date || ''} onChange={(v) => patch(open, { follow_up_date: v || null })} />}
          </div>
          <Area label="Private notes (only you see these)" rows={3} value={open.notes} onChange={(v) => setOpen({ ...open, notes: v })} />
          <div className="a-actions">
            <Btn variant="primary" onClick={() => { patch(open, { notes: open.notes || '' }); toast('Notes saved'); }}>Save notes</Btn>
            <Btn onClick={() => patch(open, { is_read: !open.is_read })}>Mark as {open.is_read ? 'unread' : 'read'}</Btn>
            <a className="a-btn" href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your CartCraft Studio inquiry')}`}>Reply by email</a>
            <Btn variant="danger" onClick={() => remove(open)}>Delete</Btn>
          </div>
        </Card>
      )}

      {rows.length === 0 ? <Empty title="Nothing here" text="No messages match. When visitors use your contact or audit forms, they appear here." /> : board && kind === 'inquiries' ? (
        <div className="a-kanban">
          {INQ_STATUS.map((st) => (
            <div className="a-kcol" key={st}>
              <h4>{st} ({rows.filter((r) => r.status === st).length})</h4>
              {rows.filter((r) => r.status === st).map((r) => (
                <div className="a-kcard" key={r.id} onClick={() => view(r)}>
                  <strong>{r.full_name}</strong>{r.is_read === false && <span className="a-pill a-pill--gold" style={{ marginLeft: 6 }}>new</span>}
                  <div className="a-muted a-small">{r.package_selected || r.email}</div>
                  <select className="a-input" style={{ marginTop: 6 }} value={r.status} onClick={(e) => e.stopPropagation()} onChange={(e) => patch(r, { status: e.target.value })} aria-label="Move to status">
                    {INQ_STATUS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>Name</th><th>Details</th><th>Status</th><th>Received</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} onClick={() => view(r)} style={{ cursor: 'pointer', fontWeight: r.is_read === false ? 700 : 400 }}>
                    <td>{r.full_name || '—'}<div className="a-muted a-small" style={{ fontWeight: 400 }}>{r.email}</div></td>
                    <td>{r.package_selected || r.subject || r.main_goal || (r.message || '').slice(0, 60)}{r.follow_up_date && <div className="a-small a-muted">Follow up: {r.follow_up_date}</div>}</td>
                    <td><span className={`a-pill a-pill--${tone(r.status)}`}>{r.status}</span></td>
                    <td className="a-muted a-small">{fmt(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
