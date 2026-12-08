import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { fetchLiveSnapshot, fetchDirectBundle, buildSnapshotData } from '../lib/cms';
import { applyTheme } from '../lib/theme';
import {
  DEFAULT_SETTINGS,
  DEFAULT_PAGES,
  DEFAULT_SECTIONS,
  DEFAULT_PORTFOLIO,
  DEFAULT_BLOG_POSTS,
  DEFAULT_REVIEWS
} from '../data/content';

const SiteContext = createContext(null);

const arr = (v) => (Array.isArray(v) ? v : []);

function mergeSettings(base, s) {
  if (!s || typeof s !== 'object') return base;
  const pickArr = (key) => (Array.isArray(s[key]) && s[key].length ? s[key] : base[key]);
  return {
    ...base,
    ...s,
    nav_items: pickArr('nav_items'),
    footer_columns: pickArr('footer_columns'),
    footer_legal_links: pickArr('footer_legal_links'),
    social_links: arr(s.social_links),
    theme: s.theme && typeof s.theme === 'object' ? s.theme : {},
    announcement: s.announcement && typeof s.announcement === 'object' ? s.announcement : {},
    seo_defaults:
      s.seo_defaults && typeof s.seo_defaults === 'object'
        ? { ...base.seo_defaults, ...s.seo_defaults }
        : base.seo_defaults
  };
}

// bundle = { settings, pages, sections, portfolio, blog, reviews, hidden_pages? }
function bundleToState(bundle) {
  const settings = mergeSettings(DEFAULT_SETTINGS, bundle.settings);

  const hidden = new Set(arr(bundle.hidden_pages));
  const pages = {};
  Object.keys(DEFAULT_PAGES).forEach((slug) => {
    if (!hidden.has(slug)) pages[slug] = DEFAULT_PAGES[slug];
  });
  arr(bundle.pages).forEach((p) => {
    pages[p.slug] = { ...DEFAULT_PAGES[p.slug], ...p };
  });

  const grouped = {};
  arr(bundle.sections).forEach((sec) => {
    const slug = sec.page_slug || 'home';
    if (!grouped[slug]) grouped[slug] = [];
    grouped[slug].push({
      ...sec,
      content: sec.content && typeof sec.content === 'object' ? sec.content : {},
      style: sec.style && typeof sec.style === 'object' ? sec.style : {}
    });
  });
  const cmsHasSections = Object.keys(grouped).length > 0;
  const sectionsByPage = {};
  Object.keys(pages).forEach((slug) => {
    if (grouped[slug]) {
      sectionsByPage[slug] = grouped[slug].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    } else {
      sectionsByPage[slug] = cmsHasSections ? [] : DEFAULT_SECTIONS[slug] || [];
    }
  });

  return {
    settings,
    pages,
    sectionsByPage,
    portfolio: arr(bundle.portfolio).length ? bundle.portfolio : DEFAULT_PORTFOLIO,
    blogPosts: arr(bundle.blog).length ? bundle.blog : DEFAULT_BLOG_POSTS,
    reviews: arr(bundle.reviews)
  };
}

const DEFAULT_STATE = {
  settings: DEFAULT_SETTINGS,
  pages: DEFAULT_PAGES,
  sectionsByPage: DEFAULT_SECTIONS,
  portfolio: DEFAULT_PORTFOLIO,
  blogPosts: DEFAULT_BLOG_POSTS,
  reviews: DEFAULT_REVIEWS
};

export function SiteProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [loadingCms, setLoadingCms] = useState(false);
  const [isPreview, setIsPreview] = useState(false);

  const loadSiteData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setLoadingCms(true);
    try {
      const wantsPreview = new URLSearchParams(window.location.search).get('preview') === 'draft';

      if (wantsPreview) {
        const { data } = await supabase.auth.getSession();
        if (data?.session) {
          const draft = await fetchDirectBundle({ includeDrafts: true });
          if (draft) {
            const snap = buildSnapshotData(draft);
            snap.hidden_pages = arr(draft.pages)
              .filter((p) => (p.status || 'published') !== 'published')
              .map((p) => p.slug);
            setState(bundleToState(snap));
            setIsPreview(true);
            return;
          }
        }
      }

      const live = await fetchLiveSnapshot();
      if (live) {
        setState(bundleToState(live));
        return;
      }

      // No snapshot yet (migration not run / nothing published): original behaviour
      const direct = await fetchDirectBundle();
      if (direct) setState(bundleToState(direct));
    } catch {
      // Supabase paused or unreachable: keep default content so the site never renders blank
    } finally {
      setLoadingCms(false);
    }
  }, []);

  useEffect(() => {
    loadSiteData();
  }, [loadSiteData]);

  const { settings } = state;

  useEffect(() => {
    applyTheme(settings);
  }, [settings]);

  useEffect(() => {
    if (settings.favicon_url) {
      let icon = document.querySelector('link[rel="icon"]');
      if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.appendChild(icon);
      }
      icon.href = settings.favicon_url;
    }
  }, [settings.favicon_url]);

  return (
    <SiteContext.Provider
      value={{
        ...state,
        loadingCms,
        isPreview,
        refreshSiteData: loadSiteData
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
