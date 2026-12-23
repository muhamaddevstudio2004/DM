-- قۆناغی ٢: داخستنی دەستڕاگەیشتنی گشتی. تەنها دوای بڵاوبوونەوەی لاپەڕە نوێیەکان.
drop policy "public write categories" on public.menu_categories;
drop policy "public update categories" on public.menu_categories;
drop policy "public delete categories" on public.menu_categories;
drop policy "public write items" on public.menu_items;
drop policy "public update items" on public.menu_items;
drop policy "public delete items" on public.menu_items;
drop policy "public read orders" on public.orders;
drop policy "public write orders" on public.orders;
drop policy "public update orders" on public.orders;
drop policy "public delete orders" on public.orders;
drop policy "public read menu images" on storage.objects;
drop policy "public upload menu images" on storage.objects;
drop policy "public update menu images" on storage.objects;
drop policy "public delete menu images" on storage.objects;

revoke all on public.menu_categories, public.menu_items, public.orders from anon, authenticated;
grant select on public.menu_categories, public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_categories, public.menu_items to authenticated;
grant select, update (status) on public.orders to authenticated;

revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

update storage.buckets set file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'] where id = 'menu-images';
