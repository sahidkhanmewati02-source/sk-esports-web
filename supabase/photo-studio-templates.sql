-- SK ESPORTS Photo Studio shared templates
-- Run once in Supabase Dashboard > SQL Editor.
create table if not exists public.photo_studio_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 32),
  image_url text not null,
  storage_path text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.photo_studio_templates enable row level security;

drop policy if exists "SK Photo templates public read" on public.photo_studio_templates;
create policy "SK Photo templates public read"
on public.photo_studio_templates for select
to anon, authenticated
using (true);

drop policy if exists "SK Photo templates admin insert" on public.photo_studio_templates;
create policy "SK Photo templates admin insert"
on public.photo_studio_templates for insert
to authenticated
with check (
  lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com'
  and created_by = auth.uid()
);

drop policy if exists "SK Photo templates admin delete" on public.photo_studio_templates;
create policy "SK Photo templates admin delete"
on public.photo_studio_templates for delete
to authenticated
using (lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com');

-- Existing public site-media bucket is reused. Public visitors can view artwork;
-- only the Super Admin can add/remove files inside photo-templates/.
drop policy if exists "SK Photo artwork public read" on storage.objects;
create policy "SK Photo artwork public read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'site-media' and (storage.foldername(name))[1] = 'photo-templates');

drop policy if exists "SK Photo artwork admin upload" on storage.objects;
create policy "SK Photo artwork admin upload"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'site-media'
  and (storage.foldername(name))[1] = 'photo-templates'
  and lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com'
);

drop policy if exists "SK Photo artwork admin delete" on storage.objects;
create policy "SK Photo artwork admin delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'site-media'
  and (storage.foldername(name))[1] = 'photo-templates'
  and lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com'
);


-- Hide / restore built-in Photo Studio templates from the player gallery
create table if not exists public.photo_studio_hidden_templates (
  template_id text primary key,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.photo_studio_hidden_templates
enable row level security;

drop policy if exists "SK Hidden photo templates public read"
on public.photo_studio_hidden_templates;

create policy "SK Hidden photo templates public read"
on public.photo_studio_hidden_templates
for select
to anon, authenticated
using (true);

drop policy if exists "SK Hidden photo templates admin insert"
on public.photo_studio_hidden_templates;

create policy "SK Hidden photo templates admin insert"
on public.photo_studio_hidden_templates
for insert
to authenticated
with check (
  lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com'
  and created_by = auth.uid()
);

drop policy if exists "SK Hidden photo templates admin delete"
on public.photo_studio_hidden_templates;

create policy "SK Hidden photo templates admin delete"
on public.photo_studio_hidden_templates
for delete
to authenticated
using (
  lower(coalesce(auth.jwt()->>'email','')) = 'sahidkhanmewati02@gmail.com'
);


-- Explicit table privileges required in addition to the RLS policies above.
-- These grants do not bypass RLS; the policies still restrict admin writes.
grant usage on schema public to anon, authenticated;
grant select on table public.photo_studio_templates to anon, authenticated;
grant insert, delete on table public.photo_studio_templates to authenticated;
grant select on table public.photo_studio_hidden_templates to anon, authenticated;
grant insert, delete on table public.photo_studio_hidden_templates to authenticated;
