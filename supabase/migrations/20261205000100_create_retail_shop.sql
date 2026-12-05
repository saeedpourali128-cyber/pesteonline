-- Retail shop foundation for Peste Online.
-- Apply this migration to Supabase before enabling the /shop routes.
-- Admin access is restricted to the existing private.is_pesteonline_admin() allow-list.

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

create table if not exists public.shop_product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.shop_products(id) on delete cascade,
  weight_grams integer not null check (weight_grams > 0),
  price_toman bigint not null check (price_toman >= 0),
  compare_at_price_toman bigint check (compare_at_price_toman is null or compare_at_price_toman >= price_toman),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  sku text unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(product_id, weight_grams)
);

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  province text not null,
  city text not null,
  postal_code text,
  shipping_address text not null,
  customer_note text,
  subtotal_toman bigint not null check (subtotal_toman >= 0),
  shipping_toman bigint not null default 0 check (shipping_toman >= 0),
  total_toman bigint not null check (total_toman >= 0),
  order_status text not null default 'pending_payment'
    check (order_status in ('pending_payment','paid','processing','shipped','delivered','cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','pending','paid','failed','refunded')),
  payment_provider text,
  payment_authority text,
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shop_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id) on delete cascade,
  product_id uuid references public.shop_products(id) on delete set null,
  product_name text not null,
  product_slug text,
  weight_grams integer not null check (weight_grams > 0),
  sku text,
  quantity integer not null check (quantity > 0),
  unit_price_toman bigint not null check (unit_price_toman >= 0),
  line_total_toman bigint not null check (line_total_toman >= 0),
  created_at timestamptz not null default now()
);

create index if not exists shop_products_public_listing_idx
  on public.shop_products (is_active, sort_order, created_at desc);
create index if not exists shop_products_category_idx
  on public.shop_products (category, is_active);
create index if not exists shop_product_variants_product_idx
  on public.shop_product_variants (product_id, is_active, weight_grams);
create index if not exists shop_orders_created_idx
  on public.shop_orders (created_at desc);
create index if not exists shop_orders_status_idx
  on public.shop_orders (order_status, payment_status);
create index if not exists shop_order_items_order_idx
  on public.shop_order_items (order_id);

create or replace function private.set_shop_updated_at()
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
for each row execute function private.set_shop_updated_at();

drop trigger if exists shop_variants_set_updated_at on public.shop_product_variants;
create trigger shop_variants_set_updated_at
before update on public.shop_product_variants
for each row execute function private.set_shop_updated_at();

drop trigger if exists shop_orders_set_updated_at on public.shop_orders;
create trigger shop_orders_set_updated_at
before update on public.shop_orders
for each row execute function private.set_shop_updated_at();

alter table public.shop_products enable row level security;
alter table public.shop_product_variants enable row level security;
alter table public.shop_orders enable row level security;
alter table public.shop_order_items enable row level security;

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

drop policy if exists shop_variants_public_read on public.shop_product_variants;
create policy shop_variants_public_read on public.shop_product_variants
for select to anon, authenticated using (
  is_active = true and price_toman > 0 and exists (
    select 1 from public.shop_products p
    where p.id = product_id and p.is_active = true
  )
);

drop policy if exists shop_variants_admin_read_all on public.shop_product_variants;
create policy shop_variants_admin_read_all on public.shop_product_variants
for select to authenticated using ((select private.is_pesteonline_admin()));

drop policy if exists shop_variants_admin_insert on public.shop_product_variants;
create policy shop_variants_admin_insert on public.shop_product_variants
for insert to authenticated with check ((select private.is_pesteonline_admin()));

drop policy if exists shop_variants_admin_update on public.shop_product_variants;
create policy shop_variants_admin_update on public.shop_product_variants
for update to authenticated using ((select private.is_pesteonline_admin()))
with check ((select private.is_pesteonline_admin()));

drop policy if exists shop_variants_admin_delete on public.shop_product_variants;
create policy shop_variants_admin_delete on public.shop_product_variants
for delete to authenticated using ((select private.is_pesteonline_admin()));

drop policy if exists shop_orders_admin_read on public.shop_orders;
create policy shop_orders_admin_read on public.shop_orders
for select to authenticated using ((select private.is_pesteonline_admin()));

drop policy if exists shop_orders_admin_update on public.shop_orders;
create policy shop_orders_admin_update on public.shop_orders
for update to authenticated using ((select private.is_pesteonline_admin()))
with check ((select private.is_pesteonline_admin()));

drop policy if exists shop_order_items_admin_read on public.shop_order_items;
create policy shop_order_items_admin_read on public.shop_order_items
for select to authenticated using ((select private.is_pesteonline_admin()));

grant select on public.shop_products, public.shop_product_variants to anon, authenticated;
grant insert, update, delete on public.shop_products, public.shop_product_variants to authenticated;
grant select, update on public.shop_orders to authenticated;
grant select on public.shop_order_items to authenticated;

-- Intentionally no public order/payment insert policy. A future Edge Function must
-- validate stock and prices server-side, create the order, initiate the chosen
-- Iranian payment gateway, and verify its callback before marking an order paid.

-- Edge Functions use the service role only on the server; never expose this key in the browser.
grant select, insert, update, delete on public.shop_products, public.shop_product_variants to service_role;
grant select, insert, update, delete on public.shop_orders, public.shop_order_items to service_role;
