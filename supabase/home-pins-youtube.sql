-- SK ESPORTS: additive support for pinned posts/links and YouTube thumbnails.
-- Safe to run more than once. Existing rows and media are preserved.
alter table public.site_posts
  add column if not exists is_pinned boolean not null default false,
  add column if not exists pinned_at timestamptz,
  add column if not exists youtube_thumbnail_url text;

alter table public.site_links
  add column if not exists is_pinned boolean not null default false,
  add column if not exists pinned_at timestamptz;

create index if not exists site_posts_pinned_created_idx
  on public.site_posts (is_pinned desc, pinned_at desc, created_at desc);

create index if not exists site_links_pinned_created_idx
  on public.site_links (is_pinned desc, pinned_at desc, created_at desc);
