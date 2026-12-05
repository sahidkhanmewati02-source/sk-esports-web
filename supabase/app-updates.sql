-- SK ESPORTS App Update Manager
create table if not exists public.app_updates (
  id uuid primary key default gen_random_uuid(),
  version text not null,
  apk_url text not null,
  file_size text,
  release_notes text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists app_updates_version_unique on public.app_updates(version);
alter table public.app_updates enable row level security;
grant select on public.app_updates to anon, authenticated;
grant insert, update, delete on public.app_updates to authenticated;
drop policy if exists "Public can read published app updates" on public.app_updates;
create policy "Public can read published app updates" on public.app_updates
for select to anon, authenticated using (status = 'published');
drop policy if exists "Super Admin can manage app updates" on public.app_updates;
create policy "Super Admin can manage app updates" on public.app_updates
for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'sahidkhanmewati02@gmail.com');
