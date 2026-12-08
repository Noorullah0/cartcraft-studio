import React from 'react';
import { Text, Area, ImageField, LinesField, Toggle, SelectField, NumberField, Repeater, Btn, Field } from './ui';
import { useAdmin } from './lib/AdminContext';

function ImagesList({ label, value, onChange }) {
  const { openPicker } = useAdmin();
  const list = Array.isArray(value) ? value : [];
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const n = [...list];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <Field label={label}>
      <div className="a-imglist">
        {list.map((g, i) => (
          <div className="a-imglist__item" key={i}>
            <img src={g.url} alt="" />
            <input className="a-input" placeholder="Image description" value={g.alt || ''} onChange={(e) => onChange(list.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} />
            <div className="a-actions">
              <Btn small onClick={() => move(i, -1)} disabled={i === 0}>↑</Btn>
              <Btn small onClick={() => move(i, 1)} disabled={i === list.length - 1}>↓</Btn>
              <Btn small variant="danger" onClick={() => onChange(list.filter((_, k) => k !== i))}>✕</Btn>
            </div>
          </div>
        ))}
      </div>
      <Btn small variant="primary" onClick={() => openPicker((urls) => onChange([...list, ...urls.map((url) => ({ url, alt: '' }))]), { multiple: true })}>
        + Add images from Media
      </Btn>
    </Field>
  );
}

export default function FieldRenderer({ fields, value, onChange }) {
  const v = value || {};
  const set = (key, val) => onChange({ ...v, [key]: val });
  return (
    <>
      {fields.map((f) => {
        const val = v[f.key];
        switch (f.kind) {
          case 'text': return <Text key={f.key} label={f.label} hint={f.hint} placeholder={f.placeholder} value={val} onChange={(x) => set(f.key, x)} />;
          case 'area': return <Area key={f.key} label={f.label} hint={f.hint} rows={f.rows} mono={f.mono} value={val} onChange={(x) => set(f.key, x)} />;
          case 'image': return <ImageField key={f.key} label={f.label} value={val} onChange={(x) => set(f.key, x)} />;
          case 'images': return <ImagesList key={f.key} label={f.label} value={val} onChange={(x) => set(f.key, x)} />;
          case 'lines': return <LinesField key={f.key} label={f.label} value={val} onChange={(x) => set(f.key, x)} />;
          case 'toggle': return <Toggle key={f.key} label={f.label} checked={val} onChange={(x) => set(f.key, x)} />;
          case 'number': return <NumberField key={f.key} label={f.label} min={f.min} max={f.max} value={val} onChange={(x) => set(f.key, x)} />;
          case 'select': {
            const cur = val ?? f.options[0]?.value ?? f.options[0];
            return <SelectField key={f.key} label={f.label} value={String(cur)} options={f.options.map((o) => (typeof o === 'string' ? { value: o, label: o } : { value: String(o.value), label: o.label }))} onChange={(x) => set(f.key, /^\d+$/.test(x) ? Number(x) : x)} />;
          }
          case 'repeater':
            return (
              <Repeater
                key={f.key}
                label={f.label}
                items={val}
                onChange={(x) => set(f.key, x)}
                newItem={f.newItem}
                itemTitle={(it, i) => (f.titleKey && it[f.titleKey]) || `#${i + 1}`}
                renderItem={(item, patch) => <FieldRenderer fields={f.fields} value={item} onChange={(nv) => patch(nv)} />}
              />
            );
          default: return null;
        }
      })}
    </>
  );
}
