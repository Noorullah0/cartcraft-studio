-- ============================================================================
-- CartCraft Studio v2 security hardening  (STEP 2 of 2)
-- Run this ONLY AFTER:  (1) migration_v2.sql ran OK  and  (2) you pressed
-- "Publish" once in the new admin (so a live snapshot exists).
-- Compare with your real policies first (pg_policies query in SETUP_GUIDE.md).
-- ============================================================================

-- A) Draft content must not be public.
-- After the first Publish the public site reads ONLY the live snapshot, so the
-- raw CMS tables can be admin-only. (The site still works from defaults if
-- the snapshot is ever unreachable.)
drop policy if exists "Public read site_pages" on public.site_pages;
drop policy if exists "Public read site_sections" on public.site_sections;
drop policy if exists "Public read site_settings" on public.site_settings;

-- B) Basic abuse limits on public forms (length + email shape).
drop policy if exists "Public insert inquiries" on public.inquiries;
create policy "Public insert inquiries" on public.inquiries
  for insert
  with check (
    length(full_name) between 1 and 200
    and length(email) <= 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and length(coalesce(message, '')) <= 5000
    and length(coalesce(store_url, '')) <= 500
    and status = 'New'
  );

drop policy if exists "Public insert store_audits" on public.store_audits;
create policy "Public insert store_audits" on public.store_audits
  for insert
  with check (
    length(coalesce(full_name, '')) <= 200
    and length(email) <= 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and length(store_url) between 1 and 500
    and length(coalesce(notes, '')) <= 5000
    and status = 'New'
  );

drop policy if exists "Public insert contact_messages" on public.contact_messages;
create policy "Public insert contact_messages" on public.contact_messages
  for insert
  with check (
    length(full_name) between 1 and 200
    and length(email) <= 254
    and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and length(message) between 1 and 5000
    and status = 'New'
  );

-- NOTE: real bot protection (rate limiting / captcha) needs an Edge Function or
-- a captcha service. These checks only stop oversized or malformed rows.

-- ROLLBACK (if the public site ever shows defaults and you want direct reads back):
--   create policy "Public read site_pages" on public.site_pages for select using (true);
--   create policy "Public read site_sections" on public.site_sections for select using (true);
--   create policy "Public read site_settings" on public.site_settings for select using (true);
