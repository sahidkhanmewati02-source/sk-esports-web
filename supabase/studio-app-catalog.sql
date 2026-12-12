-- Dynamic SK PLAY STUDIO application catalog.
-- Safe additive migration: existing app_updates and website content are not modified.
create table if not exists public.studio_apps (
  id text primary key,
  name text not null,
  category text not null default 'ANDROID APPLICATION',
  description text not null default '',
  logo_url text not null,
  github_repo text,
  guide_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.studio_app_releases (
  id uuid primary key default gen_random_uuid(),
  app_id text not null references public.studio_apps(id) on delete cascade,
  version text not null,
  apk_url text not null,
  file_size text,
  release_notes text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(app_id, version)
);
create index if not exists studio_app_releases_latest_idx on public.studio_app_releases(app_id, status, published_at desc);
alter table public.studio_apps enable row level security;
alter table public.studio_app_releases enable row level security;
grant select on public.studio_apps, public.studio_app_releases to anon, authenticated;
grant insert, update, delete on public.studio_apps, public.studio_app_releases to authenticated;
drop policy if exists "Public read published studio apps" on public.studio_apps;
create policy "Public read published studio apps" on public.studio_apps for select to anon, authenticated using (status = 'published');
drop policy if exists "Super Admin manage studio apps" on public.studio_apps;
create policy "Super Admin manage studio apps" on public.studio_apps for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com');
drop policy if exists "Public read published studio app releases" on public.studio_app_releases;
create policy "Public read published studio app releases" on public.studio_app_releases for select to anon, authenticated using (status = 'published');
drop policy if exists "Super Admin manage studio app releases" on public.studio_app_releases;
create policy "Super Admin manage studio app releases" on public.studio_app_releases for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com');

-- Seed the two existing apps without replacing or deleting any existing records.
insert into public.studio_apps (id,name,category,description,logo_url,github_repo,guide_url,status)
values
('super-block-blast','SUPER BLOCK BLAST','ANDROID GAME','Official block puzzle game published by SK PLAY STUDIO.','https://raw.githubusercontent.com/skplaystudio/block-blast-android/main/app_icon.png','skplaystudio/block-blast-android','app-super-block-blast.html','published'),
('sk-esports','SK ESPORTS','BGMI TOURNAMENT APP','Official BGMI custom tournament application by SK PLAY STUDIO.','https://raw.githubusercontent.com/skplaystudio/sk-esports-app/main/assets/sk_esports_icon.png','skplaystudio/sk-esports-app','download.html','published')
on conflict (id) do nothing;

insert into public.studio_app_releases (app_id,version,apk_url,file_size,release_notes,status,published_at)
values
('super-block-blast','1.1.0','https://github.com/skplaystudio/block-blast-android/releases/download/v1.1.0/app-release.apk','45.9 MB','Official SUPER BLOCK BLAST release v1.1.0.','published',now()),
('sk-esports','1.0.0','https://github.com/skplaystudio/sk-esports-app/releases/download/v1.0.0/app-release.apk','58.7 MB','Official SK ESPORTS release v1.0.0.','published',now())
on conflict (app_id,version) do nothing;

-- Reuse the existing site-media bucket for uploaded application logos.
-- These path-scoped policies do not change photo-template permissions.
drop policy if exists "SK app logos public read" on storage.objects;
create policy "SK app logos public read" on storage.objects
for select to anon, authenticated
using (bucket_id = 'site-media' and (storage.foldername(name))[1] = 'app-logos');
drop policy if exists "SK app logos admin upload" on storage.objects;
create policy "SK app logos admin upload" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'site-media'
  and (storage.foldername(name))[1] = 'app-logos'
  and lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com'
);
