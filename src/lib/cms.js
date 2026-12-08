// Data layer shared by the public site and the admin: live snapshot, draft bundle, snapshot builder.
import { supabase, isSupabaseConfigured } from './supabase';

const ok = () => isSupabaseConfigured && supabase;

async function safe(promise) {
  try {
    const res = await promise;
    return res && !res.error ? res.data : null;
  } catch {
    return null;
  }
}

// Latest published snapshot (what visitors see). null if table/row is missing.
export async function fetchLiveSnapshot() {
  if (!ok()) return null;
  const row = await safe(
    supabase.from('site_snapshots').select('id, data, published_at').eq('is_live', true).maybeSingle()
  );
  if (!row || !row.data || typeof row.data !== 'object') return null;
  return { id: row.id, published_at: row.published_at, ...row.data };
}

// Everything as stored right now (admin = drafts included). Public visitors get only what RLS allows.
export async function fetchDirectBundle({ includeDrafts = false } = {}) {
  if (!ok()) return null;
  const portfolioQ = supabase.from('portfolio_projects').select('*').order('sort_order', { ascending: true });
  const [settings, pages, sections, portfolio, blog, reviews] = await Promise.all([
    safe(supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle()),
    safe(supabase.from('site_pages').select('*').order('sort_order', { ascending: true })),
    safe(supabase.from('site_sections').select('*').order('sort_order', { ascending: true })),
    safe(includeDrafts ? portfolioQ : portfolioQ.eq('published', true)),
    safe(supabase.from('blog_posts').select('*').eq('published', true).order('created_at', { ascending: false })),
    safe(supabase.from('reviews').select('*').eq('status', 'approved').order('created_at', { ascending: false }))
  ]);
  if (!settings && !pages && !sections && !portfolio) return null;
  return {
    settings: settings || null,
    pages: pages || [],
    sections: sections || [],
    portfolio: portfolio || [],
    blog: blog || [],
    reviews: reviews || []
  };
}

// What goes live when you press Publish: only published pages, enabled sections, published portfolio.
export function buildSnapshotData(bundle) {
  const pages = (bundle.pages || []).filter((p) => (p.status || 'published') === 'published');
  const slugs = new Set(pages.map((p) => p.slug));
  const sections = (bundle.sections || []).filter((s) => slugs.has(s.page_slug) && s.enabled !== false);
  const hidden_pages = (bundle.pages || [])
    .filter((p) => (p.status || 'published') !== 'published')
    .map((p) => p.slug);
  return {
    version: 2,
    settings: bundle.settings,
    hidden_pages,
    pages,
    sections,
    portfolio: (bundle.portfolio || []).filter((p) => p.published !== false),
    blog: bundle.blog || [],
    reviews: bundle.reviews || []
  };
}
