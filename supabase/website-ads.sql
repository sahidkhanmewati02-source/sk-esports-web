-- SK ESPORTS Website Ads Manager
-- IMPORTANT: The website code uses public.site_ads (not public.website_ads).
-- Run this file in Supabase SQL Editor to create the exact table used by admin.js and ad-placements.js.
create table if not exists public.site_ads (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 network text not null default 'Custom',
 format text not null default 'custom',
 placement text not null default 'middle',
 selector text,
 priority integer not null default 10,
 ad_code text not null,
 enabled boolean not null default false,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint site_ads_format_check check (format in ('banner','mobile_banner','leaderboard','rectangle','responsive','native','popunder','social_bar','direct_link','video','custom')),
 constraint site_ads_placement_check check (placement in ('top','middle','bottom','sticky','head','body','selector'))
);
alter table public.site_ads enable row level security;
drop policy if exists "Public can read enabled website ads" on public.site_ads;
create policy "Public can read enabled website ads" on public.site_ads for select to anon, authenticated using (enabled = true);
drop policy if exists "Super Admin manages website ads" on public.site_ads;
create policy "Super Admin manages website ads" on public.site_ads for all to authenticated
 using (lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com')
 with check (lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com');
grant select on public.site_ads to anon, authenticated;
grant insert, update, delete on public.site_ads to authenticated;

 
-- Page targeting for Ads Manager. Existing ads stay visible on all pages.
alter table public.site_ads
 add column if not exists target_pages text[] not null default array['all']::text[];
update public.site_ads set target_pages = array['all']::text[] where target_pages is null or cardinality(target_pages) = 0;
