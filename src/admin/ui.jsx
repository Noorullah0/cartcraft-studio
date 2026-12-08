import React, { useEffect, useState } from 'react';
import { useAdmin } from './lib/AdminContext';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="a-pagehead">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="a-muted">{subtitle}</p>}
      </div>
      {actions && <div className="a-actions">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, actions, className = '' }) {
  return (
    <section className={`a-card ${className}`}>
      {(title || actions) && (
        <div className="a-card__head">
          {title && <h2>{title}</h2>}
          {actions && <div className="a-actions">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Btn({ variant = 'default', small, children, ...rest }) {
  return (
    <button type="button" className={`a-btn a-btn--${variant} ${small ? 'a-btn--sm' : ''}`} {...rest}>
      {children}
    </button>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="a-field">
      {label && <span className="a-field__label">{label}</span>}
      {children}
      {hint && <span className="a-hint">{hint}</span>}
    </label>
  );
}

export function Text({ label, value, onChange, hint, placeholder, type = 'text', list, maxLength }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="a-input"
        type={type}
        value={value ?? ''}
        placeholder={placeholder}
        list={list}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function NumberField({ label, value, onChange, hint, min, max, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="a-input"
        type="number"
        min={min}
        max={max}
        placeholder={placeholder}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
      />
    </Field>
  );
}

export function Area({ label, value, onChange, rows = 4, hint, mono, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        className={`a-input ${mono ? 'a-mono' : ''}`}
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        spellCheck={!mono}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function SelectField({ label, value, onChange, options, hint }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  return (
    <Field label={label} hint={hint}>
      <select className="a-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="a-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {hint && <em className="a-hint"> {hint}</em>}
      </span>
    </label>
  );
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function ColorField({ label, value, onChange, hint, allowClear, fallback = '#ffffff' }) {
  const valid = HEX.test(value || '');
  return (
    <Field label={label} hint={hint}>
      <div className="a-colorrow">
        <input
          type="color"
          className="a-color"
          value={valid && value.length === 7 ? value : fallback}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />
        <input
          className="a-input"
          value={value ?? ''}
          placeholder="#RRGGBB"
          onChange={(e) => onChange(e.target.value)}
        />
        {allowClear && value && (
          <Btn small onClick={() => onChange('')}>
            Clear
          </Btn>
        )}
      </div>
    </Field>
  );
}

export function ImageField({ label, value, onChange, hint }) {
  const { openPicker } = useAdmin();
  return (
    <Field label={label} hint={hint}>
      <div className="a-imagefield">
        {value ? <img src={value} alt="" className="a-imagefield__thumb" /> : <div className="a-imagefield__empty">No image</div>}
        <div className="a-imagefield__ctrl">
          <input
            className="a-input"
            value={value ?? ''}
            placeholder="https://… or choose from Media"
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="a-actions">
            <Btn small variant="primary" onClick={() => openPicker((urls) => onChange(urls[0]))}>
              Choose from Media
            </Btn>
            {value && (
              <Btn small onClick={() => onChange('')}>
                Remove
              </Btn>
            )}
          </div>
        </div>
      </div>
    </Field>
  );
}

const parseLines = (t) => t.split('\n').map((s) => s.trim()).filter(Boolean);
export function LinesField({ label, value, onChange, hint, rows = 4 }) {
  const list = Array.isArray(value) ? value : [];
  const [text, setText] = useState(list.join('\n'));
  useEffect(() => {
    if (JSON.stringify(parseLines(text)) !== JSON.stringify(list)) setText(list.join('\n'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(list)]);
  return (
    <Field label={label} hint={hint || 'One item per line'}>
      <textarea
        className="a-input"
        rows={rows}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseLines(e.target.value));
        }}
      />
    </Field>
  );
}

export function Repeater({ label, items, onChange, newItem, renderItem, itemTitle, addLabel = 'Add item', max, empty }) {
  const list = Array.isArray(items) ? items : [];
  const set = (i, patch) => onChange(list.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="a-repeater">
      <div className="a-repeater__head">
        <strong>{label}</strong>
        <Btn small variant="primary" disabled={max && list.length >= max} onClick={() => onChange([...list, newItem()])}>
          + {addLabel}
        </Btn>
      </div>
      {list.length === 0 && <p className="a-muted a-empty-line">{empty || 'Nothing here yet.'}</p>}
      {list.map((item, i) => (
        <div className="a-repeater__item" key={i}>
          <div className="a-repeater__bar">
            <span className="a-repeater__title">{itemTitle ? itemTitle(item, i) : `#${i + 1}`}</span>
            <div className="a-actions">
              <Btn small onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</Btn>
              <Btn small onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move down">↓</Btn>
              <Btn small variant="danger" onClick={() => onChange(list.filter((_, idx) => idx !== i))}>Delete</Btn>
            </div>
          </div>
          {renderItem(item, (patch) => set(i, patch), i)}
        </div>
      ))}
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="a-tabs" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={value === t.value}
          className={`a-tab ${value === t.value ? 'a-tab--on' : ''}`}
          onClick={() => onChange(t.value)}
        >
          {t.label}
          {t.badge ? <span className="a-badge">{t.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function Empty({ title, text, action }) {
  return (
    <div className="a-emptybox">
      <h3>{title}</h3>
      {text && <p className="a-muted">{text}</p>}
      {action}
    </div>
  );
}

export function useUnsavedGuard(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
}

export function confirmAction(message) {
  return window.confirm(message);
}

export function Loading({ text = 'Loading…' }) {
  return <p className="a-muted">{text}</p>;
}
