-- Restrict management of public website assets to configured Peste Online admins.
-- Public bucket reads remain public; only writes and deletes are restricted.
drop policy if exists "Authenticated upload site assets" on storage.objects;
drop policy if exists "Peste Online admins upload site assets" on storage.objects;
create policy "Peste Online admins upload site assets"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'site-assets' and (select private.is_pesteonline_admin()));

drop policy if exists "Peste Online admins update site assets" on storage.objects;
create policy "Peste Online admins update site assets"
  on storage.objects for update to authenticated
  using (bucket_id = 'site-assets' and (select private.is_pesteonline_admin()))
  with check (bucket_id = 'site-assets' and (select private.is_pesteonline_admin()));

drop policy if exists "Peste Online admins delete site assets" on storage.objects;
create policy "Peste Online admins delete site assets"
  on storage.objects for delete to authenticated
  using (bucket_id = 'site-assets' and (select private.is_pesteonline_admin()));

-- Public pages access via anon. Authenticated access to these tables is reserved
-- for the protected admin interface, avoiding duplicate permissive SELECT policies.
drop policy if exists admin_articles_public_select_published on public.admin_articles;
create policy admin_articles_public_select_published
  on public.admin_articles for select to anon using (status = 'published');

drop policy if exists daily_prices_public_select_visible_products on public.daily_prices;
create policy daily_prices_public_select_visible_products
  on public.daily_prices for select to anon
  using (exists (select 1 from public.pistachio_prices p where p.id = daily_prices.product_id and p.is_visible = true));

drop policy if exists pistachio_prices_public_select_visible on public.pistachio_prices;
create policy pistachio_prices_public_select_visible
  on public.pistachio_prices for select to anon using (is_visible = true);

drop policy if exists shop_products_public_read on public.shop_products;
create policy shop_products_public_read
  on public.shop_products for select to anon using (is_active = true);

drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read
  on public.site_content for select to anon using (is_published = true);

drop policy if exists site_settings_public_select_public on public.site_settings;
create policy site_settings_public_select_public
  on public.site_settings for select to anon using (is_public = true);
