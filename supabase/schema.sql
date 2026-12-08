-- CartCraft Studio Supabase Schema & RLS Setup
-- Run this inside the Supabase SQL Editor. Existing tables/policies are preserved via IF NOT EXISTS / CREATE OR REPLACE.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper function to check if current user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE lower(au.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 1. admin_users
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default',
  brand_name text NOT NULL DEFAULT 'CartCraft Studio',
  tagline text NOT NULL DEFAULT 'We Build Shopify Stores That Help Brands Grow.',
  email text NOT NULL DEFAULT 'hello@cartcraftstudio.com',
  whatsapp_number text NOT NULL DEFAULT '',
  whatsapp_default_message text NOT NULL DEFAULT 'Hi Sibghat, I would like to discuss a Shopify project with CartCraft Studio.',
  linkedin_url text NOT NULL DEFAULT 'https://www.linkedin.com',
  location text NOT NULL DEFAULT 'Quetta, Pakistan',
  experience_label text NOT NULL DEFAULT '2 Years Shopify Experience',
  logo_url text NOT NULL DEFAULT '',
  favicon_url text NOT NULL DEFAULT '',
  header_cta_label text NOT NULL DEFAULT 'Get Free Audit',
  header_cta_link text NOT NULL DEFAULT '/contact?type=audit',
  nav_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  footer_columns jsonb NOT NULL DEFAULT '[]'::jsonb,
  footer_legal_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  copyright_text text NOT NULL DEFAULT 'CartCraft Studio. All rights reserved.',
  seo_defaults jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. site_pages
CREATE TABLE IF NOT EXISTS public.site_pages (
  slug text PRIMARY KEY,
  title text NOT NULL,
  meta_title text NOT NULL DEFAULT '',
  meta_description text NOT NULL DEFAULT '',
  og_image text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'published',
  sort_order int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. site_sections
CREATE TABLE IF NOT EXISTS public.site_sections (
  id text PRIMARY KEY,
  page_slug text NOT NULL REFERENCES public.site_pages(slug) ON DELETE CASCADE,
  section_type text NOT NULL,
  title text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_sections_page_order
  ON public.site_sections (page_slug, sort_order);

-- 5. portfolio_projects
CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text NOT NULL DEFAULT 'Skincare & Beauty',
  summary text NOT NULL DEFAULT '',
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  image_url text NOT NULL DEFAULT '',
  image_alt text NOT NULL DEFAULT '',
  live_url text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT true,
  published boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. blog_posts
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Shopify CRO',
  cover_image text NOT NULL DEFAULT '',
  cover_alt text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  company_or_store text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  rating int NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  quote text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. inquiries
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  store_url text NOT NULL DEFAULT '',
  package_selected text NOT NULL DEFAULT '',
  budget_note text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  source_page text NOT NULL DEFAULT '/contact',
  status text NOT NULL DEFAULT 'New' CHECK (
    status IN (
      'New',
      'Contacted',
      'Discussion',
      'Quote Sent',
      'Negotiation',
      'Project Confirmed',
      'Completed',
      'Not Interested'
    )
  ),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. store_audits
CREATE TABLE IF NOT EXISTS public.store_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL,
  store_url text NOT NULL,
  main_goal text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'New',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. contact_messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'New',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Policies: admin_users
DROP POLICY IF EXISTS "Admin users can view admin list" ON public.admin_users;
CREATE POLICY "Admin users can view admin list"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Policies: Public read + Admin write for CMS tables
DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
  ON public.site_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin write site_settings" ON public.site_settings;
CREATE POLICY "Admin write site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read site_pages" ON public.site_pages;
CREATE POLICY "Public read site_pages"
  ON public.site_pages FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin write site_pages" ON public.site_pages;
CREATE POLICY "Admin write site_pages"
  ON public.site_pages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read site_sections" ON public.site_sections;
CREATE POLICY "Public read site_sections"
  ON public.site_sections FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin write site_sections" ON public.site_sections;
CREATE POLICY "Admin write site_sections"
  ON public.site_sections FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read published portfolio" ON public.portfolio_projects;
CREATE POLICY "Public read published portfolio"
  ON public.portfolio_projects FOR SELECT
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin write portfolio" ON public.portfolio_projects;
CREATE POLICY "Admin write portfolio"
  ON public.portfolio_projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read published blog" ON public.blog_posts;
CREATE POLICY "Public read published blog"
  ON public.blog_posts FOR SELECT
  USING (published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin write blog" ON public.blog_posts;
CREATE POLICY "Admin write blog"
  ON public.blog_posts FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public read approved reviews" ON public.reviews;
CREATE POLICY "Public read approved reviews"
  ON public.reviews FOR SELECT
  USING (status = 'approved' OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage reviews" ON public.reviews;
CREATE POLICY "Admin manage reviews"
  ON public.reviews FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies: Lead & Form tables (Public insert, Admin read/update/delete)
DROP POLICY IF EXISTS "Public insert inquiries" ON public.inquiries;
CREATE POLICY "Public insert inquiries"
  ON public.inquiries FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage inquiries" ON public.inquiries;
CREATE POLICY "Admin manage inquiries"
  ON public.inquiries FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public insert store_audits" ON public.store_audits;
CREATE POLICY "Public insert store_audits"
  ON public.store_audits FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage store_audits" ON public.store_audits;
CREATE POLICY "Admin manage store_audits"
  ON public.store_audits FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Public insert contact_messages" ON public.contact_messages;
CREATE POLICY "Public insert contact_messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage contact_messages" ON public.contact_messages;
CREATE POLICY "Admin manage contact_messages"
  ON public.contact_messages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Storage Bucket: cms-media
INSERT INTO storage.buckets (id, name, public)
VALUES ('cms-media', 'cms-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public view cms-media" ON storage.objects;
CREATE POLICY "Public view cms-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'cms-media');

DROP POLICY IF EXISTS "Admin upload cms-media" ON storage.objects;
CREATE POLICY "Admin upload cms-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'cms-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin update cms-media" ON storage.objects;
CREATE POLICY "Admin update cms-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'cms-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'cms-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin delete cms-media" ON storage.objects;
CREATE POLICY "Admin delete cms-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'cms-media' AND public.is_admin());
