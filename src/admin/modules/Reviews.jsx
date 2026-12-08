import React, { useCallback, useEffect, useState } from 'react';
import { sb } from '../lib/api';
import { useAdmin } from '../lib/AdminContext';
import { PageHeader, Card, Btn, Text, Area, NumberField, SelectField, Loading, Empty } from '../ui';

const blank = { author_name: '', company_or_store: '', country: '', rating: 5, quote: '', status: 'pending' };

export default function Reviews() {
  const { toast, fail, markChanged } = useAdmin();
  const [rows, setRows] = useState(null);
  const [edit, setEdit] = useState(null);
  const load = useCallback(async () => { const { data, error } = await sb.from('reviews').select('*').order('created_at', { ascending: false }); if (error) fail(error); setRows(data || []); }, [fail]);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!edit.author_name.trim() || !edit.quote.trim()) return toast('Name and review text are required', 'error');
    const { id, created_at, ...p } = edit;
    const { error } = await (id ? sb.from('reviews').update(p).eq('id', id) : sb.from('reviews').insert(p));
    if (error) return fail(error);
    toast('Saved'); setEdit(null); await markChanged(); load();
  };
  const setStatus = async (r, status) => { const { error } = await sb.from('reviews').update({ status }).eq('id', r.id); if (error) return fail(error); await markChanged(); load(); };
  const remove = async (r) => { if (!window.confirm('Delete this review?')) return; const { error } = await sb.from('reviews').delete().eq('id', r.id); if (error) return fail(error); await markChanged(); load(); };

  if (rows === null) return <Loading />;
  return (
    <>
      <PageHeader title="Reviews" subtitle="Add only real feedback from real clients. Only Approved reviews are shown on your website." actions={<Btn variant="primary" onClick={() => setEdit({ ...blank })}>+ Add review</Btn>} />
      {edit && (
        <Card title={edit.id ? 'Edit review' : 'New review'}>
          <div className="a-grid3"><Text label="Client name" value={edit.author_name} onChange={(v) => setEdit({ ...edit, author_name: v })} /><Text label="Store / company" value={edit.company_or_store} onChange={(v) => setEdit({ ...edit, company_or_store: v })} /><Text label="Country" value={edit.country} onChange={(v) => setEdit({ ...edit, country: v })} /></div>
          <Area label="Review text" rows={4} value={edit.quote} onChange={(v) => setEdit({ ...edit, quote: v })} />
          <div className="a-grid2"><NumberField label="Rating (1–5)" min={1} max={5} value={edit.rating} onChange={(v) => setEdit({ ...edit, rating: Math.min(5, Math.max(1, v || 5)) })} /><SelectField label="Status" value={edit.status} onChange={(v) => setEdit({ ...edit, status: v })} options={['pending', 'approved', 'rejected']} /></div>
          <div className="a-actions"><Btn variant="primary" onClick={save}>Save</Btn><Btn onClick={() => setEdit(null)}>Cancel</Btn></div>
        </Card>
      )}
      {rows.length === 0 ? <Empty title="No reviews yet" text="That is fine — the website simply shows no review section until you add a real one." /> : (
        <Card>{rows.map((r) => (
          <div className="a-row" key={r.id}>
            <div className="a-row__main"><strong>{r.author_name}</strong> <span className="a-muted">{[r.company_or_store, r.country].filter(Boolean).join(' · ')}</span> {'★'.repeat(r.rating)} <span className={`a-pill ${r.status === 'approved' ? 'a-pill--green' : r.status === 'rejected' ? 'a-pill--red' : 'a-pill--gold'}`}>{r.status}</span><div>{r.quote}</div></div>
            <div className="a-actions">
              {r.status !== 'approved' && <Btn small variant="primary" onClick={() => setStatus(r, 'approved')}>Approve</Btn>}
              {r.status === 'approved' && <Btn small onClick={() => setStatus(r, 'pending')}>Unapprove</Btn>}
              <Btn small onClick={() => setEdit({ ...r })}>Edit</Btn><Btn small variant="danger" onClick={() => remove(r)}>Delete</Btn>
            </div>
          </div>
        ))}</Card>
      )}
    </>
  );
}
