-- Multilingual editable content for corporate pages.
create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  page_key text not null check (page_key in ('about','quality','sourcing','export','contact')),
  language_code text not null check (language_code in ('fa','en','ar','ru','zh')),
  title text not null default '',
  intro text not null default '',
  blocks jsonb not null default '[]'::jsonb check (jsonb_typeof(blocks) = 'array'),
  cta text not null default '',
  products_label text not null default '',
  footer_text text not null default '',
  is_published boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (page_key, language_code)
);
create index if not exists site_content_public_lookup_idx
  on public.site_content (page_key, language_code, is_published);
alter table public.site_content enable row level security;
drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read on public.site_content
  for select to anon, authenticated using (is_published = true);
drop policy if exists site_content_admin_read on public.site_content;
create policy site_content_admin_read on public.site_content
  for select to authenticated using ((select private.is_pesteonline_admin()));
drop policy if exists site_content_admin_insert on public.site_content;
create policy site_content_admin_insert on public.site_content
  for insert to authenticated with check ((select private.is_pesteonline_admin()));
drop policy if exists site_content_admin_update on public.site_content;
create policy site_content_admin_update on public.site_content
  for update to authenticated using ((select private.is_pesteonline_admin()))
  with check ((select private.is_pesteonline_admin()));
drop policy if exists site_content_admin_delete on public.site_content;
create policy site_content_admin_delete on public.site_content
  for delete to authenticated using ((select private.is_pesteonline_admin()));
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
grant select, insert, update, delete on public.site_content to service_role;
create or replace function private.set_site_content_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
before update on public.site_content
for each row execute function private.set_site_content_updated_at();
