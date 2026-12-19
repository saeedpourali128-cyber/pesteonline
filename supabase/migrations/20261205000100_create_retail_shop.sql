-- Wholesale product catalog for Peste Online.
-- Product inquiries are handled directly through WhatsApp / Instagram.
-- No public retail cart, order creation, or payment tables are required.

create table if not exists public.shop_products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null check (category in ('akbari','ahmad-aghaei','fandoghi','kaleh-ghouchi','badami','pistachio-kernels','other')),
  short_description text not null default '',
  description text not null default '',
  cover_image text,
  gallery_urls text[] not null default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shop_products_public_listing_idx
  on public.shop_products (is_active, sort_order, created_at desc);
create index if not exists shop_products_category_idx
  on public.shop_products (category, is_active);

create or replace function private.set_shop_product_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists shop_products_set_updated_at on public.shop_products;
create trigger shop_products_set_updated_at
before update on public.shop_products
for each row execute function private.set_shop_product_updated_at();

alter table public.shop_products enable row level security;

drop policy if exists shop_products_public_read on public.shop_products;
create policy shop_products_public_read on public.shop_products
for select to anon, authenticated using (is_active = true);

drop policy if exists shop_products_admin_read_all on public.shop_products;
create policy shop_products_admin_read_all on public.shop_products
for select to authenticated using ((select private.is_pesteonline_admin()));

drop policy if exists shop_products_admin_insert on public.shop_products;
create policy shop_products_admin_insert on public.shop_products
for insert to authenticated with check ((select private.is_pesteonline_admin()));

drop policy if exists shop_products_admin_update on public.shop_products;
create policy shop_products_admin_update on public.shop_products
for update to authenticated using ((select private.is_pesteonline_admin()))
with check ((select private.is_pesteonline_admin()));

drop policy if exists shop_products_admin_delete on public.shop_products;
create policy shop_products_admin_delete on public.shop_products
for delete to authenticated using ((select private.is_pesteonline_admin()));

grant select on public.shop_products to anon, authenticated;
grant insert, update, delete on public.shop_products to authenticated;
grant select, insert, update, delete on public.shop_products to service_role;
