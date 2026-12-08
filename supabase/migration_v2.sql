-- ============================================================================
-- CartCraft Studio v2 migration  (STEP 1 of 2)
-- Safe to run more than once. It only ADDS columns/tables/functions.
-- It does not delete data, does not disable RLS and does not remove policies.
-- Run in: Supabase Dashboard > SQL Editor.  Take a backup first (Settings tab > Export backup).
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------- site_settings: theme, custom css, announcement, social, footer ----------
alter table public.site_settings add column if not exists theme jsonb not null default '{}'::jsonb;
alter table public.site_settings add column if not exists custom_css text not null default '';
alter table public.site_settings add column if not exists announcement jsonb not null default '{}'::jsonb;
alter table public.site_settings add column if not exists social_links jsonb not null default '[]'::jsonb;
alter table public.site_settings add column if not exists footer_text text not null default '';
alter table public.site_settings add column if not exists footer_logo_url text not null default '';
alter table public.site_settings add column if not exists header_sticky boolean not null default true;

-- ---------- pages / sections ----------
alter table public.site_pages add column if not exists noindex boolean not null default false;
alter table public.site_sections add column if not exists style jsonb not null default '{}'::jsonb;

-- ---------- portfolio: gallery, tags, mobile image, demo label ----------
alter table public.portfolio_projects add column if not exists gallery jsonb not null default '[]'::jsonb;
alter table public.portfolio_projects add column if not exists tags jsonb not null default '[]'::jsonb;
alter table public.portfolio_projects add column if not exists mobile_image_url text not null default '';
alter table public.portfolio_projects add column if not exists is_demo boolean not null default false;

-- ---------- leads: read flag, notes, follow-up ----------
alter table public.inquiries add column if not exists is_read boolean not null default false;
alter table public.inquiries add column if not exists follow_up_date date;
alter table public.store_audits add column if not exists is_read boolean not null default false;
alter table public.store_audits add column if not exists notes text not null default '';
alter table public.contact_messages add column if not exists is_read boolean not null default false;
alter table public.contact_messages add column if not exists notes text not null default '';

-- ---------- media library metadata ----------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  path text unique not null,
  url text not null,
  name text not null default '',
  alt text not null default '',
  folder text not null default 'general',
  size_bytes bigint not null default 0,
  mime text not null default '',
  created_at timestamptz not null default now()
);
alter table public.media_assets enable row level security;

drop policy if exists "Public read media_assets" on public.media_assets;
create policy "Public read media_assets" on public.media_assets
  for select using (true);

drop policy if exists "Admin manage media_assets" on public.media_assets;
create policy "Admin manage media_assets" on public.media_assets
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- publish snapshots (draft / publish / history / revert) ----------
create table if not exists public.site_snapshots (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  published_at timestamptz not null default now(),
  note text not null default '',
  data jsonb not null,
  is_live boolean not null default false
);
create unique index if not exists site_snapshots_one_live
  on public.site_snapshots ((is_live)) where is_live;
alter table public.site_snapshots enable row level security;

-- the public can read ONLY the live snapshot; admin can read the whole history
drop policy if exists "Public read live snapshot" on public.site_snapshots;
create policy "Public read live snapshot" on public.site_snapshots
  for select using (is_live or public.is_admin());

drop policy if exists "Admin manage snapshots" on public.site_snapshots;
create policy "Admin manage snapshots" on public.site_snapshots
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.publish_snapshot(p_data jsonb, p_note text default '')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare new_id uuid;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  update public.site_snapshots set is_live = false where is_live;
  insert into public.site_snapshots (note, data, is_live, published_at)
  values (coalesce(p_note, ''), p_data, true, now())
  returning id into new_id;
  -- keep the newest 30 old versions
  delete from public.site_snapshots
  where id in (
    select id from public.site_snapshots
    where not is_live
    order by created_at desc
    offset 30
  );
  return new_id;
end;
$$;

create or replace function public.restore_snapshot(p_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  if not exists (select 1 from public.site_snapshots where id = p_id) then
    raise exception 'snapshot not found';
  end if;
  update public.site_snapshots set is_live = false where is_live;
  update public.site_snapshots set is_live = true, published_at = now() where id = p_id;
  return p_id;
end;
$$;

revoke all on function public.publish_snapshot(jsonb, text) from public;
revoke all on function public.restore_snapshot(uuid) from public;
grant execute on function public.publish_snapshot(jsonb, text) to authenticated;
grant execute on function public.restore_snapshot(uuid) to authenticated;
