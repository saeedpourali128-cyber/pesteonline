alter table public.shop_products
  add column if not exists video_url text,
  add column if not exists specifications text[] not null default '{}';

comment on column public.shop_products.specifications is
  'Wholesale product size grades and technical specifications shown on the public product page.';
