
// Small helpers every admin module uses. All writes go to Supabase tables = DRAFT.
// Visitors only see changes after "Publish" (snapshot).

import { supabase } from '../../lib/supabase';
import { DEFAULT_SETTINGS } from '../../data/content';
import { fetchDirectBundle, buildSnapshotData } from '../../lib/cms';

export const sb = supabase;
export const nowIso = () => new Date().toISOString();

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

export const uid = (p = 'id') =>
  `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function friendlyError(err) {
  const msg =
    (err && (err.message || err.details || String(err))) ||
    'Something went wrong';

  if (
    /does not exist|could not find the|schema cache|relation .* does not exist/i.test(msg)
  ) {
    return 'Database is missing the v2 columns/tables. Check supabase/migration_v2.sql.';
  }

  if (/row-level security|permission denied|not allowed/i.test(msg)) {
    return 'Permission denied. Check that your email is in admin_users and RLS policies exist.';
  }

  return msg;
}

// Marks "there are unpublished changes" by bumping the settings row.
export async function touch() {
  if (!sb) return;

  const { error } = await sb
    .from('site_settings')
    .upsert(
      { id: 'default', updated_at: nowIso() },
      { onConflict: 'id' }
    );

  if (error) throw error;
}

// Checks the required v2 tables and columns.
export async function loadStatus() {
  if (!sb) {
    return {
      migrated: false,
      live: null,
      changedAt: null,
      dirty: false
    };
  }

  const checks = await Promise.all([
    // Snapshot table
    sb
      .from('site_snapshots')
      .select('id, published_at, note, is_live')
      .eq('is_live', true)
      .maybeSingle(),

    // Media library table
    sb
      .from('media_assets')
      .select('id', { head: true, count: 'exact' }),

    // Site settings v2 columns
    sb
      .from('site_settings')
      .select(
        'theme, custom_css, announcement, social_links, footer_text, footer_logo_url, header_sticky',
        { head: true }
      ),

    // Pages v2 column
    sb
      .from('site_pages')
      .select('noindex', { head: true }),

    // Sections v2 column
    sb
      .from('site_sections')
      .select('style', { head: true }),

    // Portfolio v2 columns
    sb
      .from('portfolio_projects')
      .select('gallery, tags, mobile_image_url, is_demo', { head: true }),

    // Inquiry v2 columns
    sb
      .from('inquiries')
      .select('is_read, follow_up_date', { head: true }),

    // Store audit v2 columns
    sb
      .from('store_audits')
      .select('is_read, notes', { head: true }),

    // Contact message v2 columns
    sb
      .from('contact_messages')
      .select('is_read, notes', { head: true })
  ]);

  const failedChecks = checks.filter((result) => result.error);

  if (failedChecks.length > 0) {
    console.error('CartCraft v2 migration check failed:', failedChecks);

    return {
      migrated: false,
      live: null,
      changedAt: null,
      dirty: false
    };
  }

  const snap = checks[0];

  const { data: settings, error: settingsError } = await sb
    .from('site_settings')
    .select('updated_at')
    .eq('id', 'default')
    .maybeSingle();

  if (settingsError) {
    console.error('Could not read site settings:', settingsError);

    return {
      migrated: false,
      live: null,
      changedAt: null,
      dirty: false
    };
  }

  const live = snap.data || null;
  const changedAt = settings?.updated_at || null;

  let dirty = false;

  if (!live) {
    dirty = true;
  } else if (changedAt) {
    dirty =
      new Date(changedAt).getTime() >
      new Date(live.published_at).getTime() + 500;
  }

  return {
    migrated: true,
    live,
    changedAt,
    dirty
  };
}

export async function publishSite(note = '') {
  const draft = await fetchDirectBundle({ includeDrafts: true });

  if (!draft) {
    throw new Error('Could not read your content from Supabase.');
  }

  const data = buildSnapshotData(draft);

  const { error } = await sb.rpc('publish_snapshot', {
    p_data: data,
    p_note: note
  });

  if (error) throw error;

  return data;
}

const arr = (v) => (Array.isArray(v) ? v : []);

export function withDefaults(row) {
  const s = row || {};

  const pick = (k) =>
    Array.isArray(s[k]) && s[k].length
      ? s[k]
      : DEFAULT_SETTINGS[k];

  return {
    ...DEFAULT_SETTINGS,
    ...s,
    nav_items: pick('nav_items'),
    footer_columns: pick('footer_columns'),
    footer_legal_links: pick('footer_legal_links'),
    social_links: arr(s.social_links),
    theme: s.theme && typeof s.theme === 'object' ? s.theme : {},
    announcement:
      s.announcement && typeof s.announcement === 'object'
        ? s.announcement
        : {},
    seo_defaults: {
      ...DEFAULT_SETTINGS.seo_defaults,
      ...(s.seo_defaults || {})
    },
    custom_css: s.custom_css || '',
    footer_text: s.footer_text || '',
    footer_logo_url: s.footer_logo_url || '',
    header_sticky: s.header_sticky !== false
  };
}

export async function loadSettingsDoc() {
  const { data, error } = await sb
    .from('site_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) throw error;

  return withDefaults(data);
}

// Saves only the keys you pass, so older databases without v2 columns still work for old fields.
export async function saveSettingsPatch(patch) {
  const { error } = await sb
    .from('site_settings')
    .upsert(
      { id: 'default', ...patch, updated_at: nowIso() },
      { onConflict: 'id' }
    );

  if (error) throw error;
}

export function downloadFile(filename, text, type = 'text/plain') {
  const blob = new Blob([text], {
    type: `${type};charset=utf-8`
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = filename;

  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function toCsv(rows, columns) {
  const esc = (v) => {
    let t = v === null || v === undefined ? '' : String(v);

    // stop spreadsheet formula injection
    if (/^[=+\-@\t\r]/.test(t)) {
      t = `'${t}`;
    }

    return `"${t.replace(/"/g, '""')}"`;
  };

  return [
    columns.join(','),
    ...rows.map((r) => columns.map((c) => esc(r[c])).join(','))
  ].join('\n');
}
