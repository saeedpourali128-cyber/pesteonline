alter table public.site_content
  add column if not exists hero_image_url text,
  add column if not exists gallery_urls text[] not null default '{}'::text[],
  add column if not exists video_url text;
