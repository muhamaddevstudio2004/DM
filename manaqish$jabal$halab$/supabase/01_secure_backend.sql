-- قۆناغی ١: زیادکردنی بنەمای پارێزراو. هیچ شتێکی ئێستا ناشکێنێت.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- تەنها ئەو هەژمارانەی لێرەن دەستیان بە داشبۆرد دەگات
create table private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create function public.is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$ select private.is_admin(); $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ڕێکخستنەکانی خواردنگە (یەک ڕیز)
create table public.restaurant_settings (
  id smallint primary key default 1 check (id = 1),
  name_ku text not null check (char_length(name_ku) between 1 and 80),
  name_ar text not null check (char_length(name_ar) between 1 and 80),
  address_ku text not null default '' check (char_length(address_ku) <= 200),
  address_ar text not null default '' check (char_length(address_ar) <= 200),
  whatsapp text not null check (whatsapp ~ '^964[0-9]{10}$'),
  map_url text check (map_url ~ '^https://[^[:space:]"<>]+$' and char_length(map_url) <= 500),
  updated_at timestamptz not null default now()
);
insert into public.restaurant_settings (id, name_ku, name_ar, address_ku, address_ar, whatsapp)
values (1, 'مناقیش جبل حلب', 'مناقیش جبل حلب', 'هەولێر، ئەندازیاران', 'أربيل، المهندسين', '9647517371460');
alter table public.restaurant_settings enable row level security;
revoke all on public.restaurant_settings from anon, authenticated;
grant select on public.restaurant_settings to anon, authenticated;
grant update on public.restaurant_settings to authenticated;
create policy "settings read" on public.restaurant_settings for select to anon, authenticated using (true);
create policy "settings admin update" on public.restaurant_settings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- داواکاری: ناسێنەری یەکجاری بۆ ڕێگری لە دووبارەبوونەوە
alter table public.orders add column client_token uuid;
create unique index orders_client_token_key on public.orders (client_token);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_phone_created_idx on public.orders (customer_phone, created_at desc);
create index menu_items_category_id_idx on public.menu_items (category_id);
alter table public.menu_items add constraint menu_items_price_positive check (price > 0);

create table private.order_sources (
  order_id bigint primary key references public.orders(id) on delete cascade,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index order_sources_ip_idx on private.order_sources (ip_hash, created_at desc);
alter table private.order_sources enable row level security;
revoke all on private.order_sources from public, anon, authenticated;

-- تەنها ڕێگەی دروستکردنی داواکاری بۆ کڕیار. نرخ لە مینۆوە دێت، نەک لە وێبگەڕەوە.
create function public.place_order(
  p_token uuid, p_name text, p_phone text,
  p_lat double precision, p_lng double precision, p_note text, p_items jsonb
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'));
  v_note text := btrim(coalesce(p_note, ''));
  v_phone text := regexp_replace(translate(coalesce(p_phone, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'), '[^0-9]', '', 'g');
  v_ip text; v_items jsonb; v_total numeric; v_lines int; v_order public.orders;
begin
  if p_token is null then raise exception 'bad_request'; end if;

  -- دووبارە ناردنی هەمان داواکاری: هەمان وەڵام
  perform pg_advisory_xact_lock(hashtextextended(p_token::text, 1));
  select * into v_order from public.orders where client_token = p_token;
  if found then
    return jsonb_build_object('id', v_order.id, 'total', v_order.total, 'items', v_order.items);
  end if;

  if char_length(v_name) not between 1 and 80 then raise exception 'bad_name'; end if;
  if char_length(v_note) > 500 then raise exception 'bad_note'; end if;
  v_phone := regexp_replace(v_phone, '^(00964|964)', '');
  if left(v_phone, 1) <> '0' then v_phone := '0' || v_phone; end if;
  if v_phone !~ '^07[0-9]{9}$' then raise exception 'bad_phone'; end if;
  if p_lat is null or p_lng is null or not (p_lat between -90 and 90) or not (p_lng between -180 and 180)
    then raise exception 'bad_location'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then raise exception 'bad_items'; end if;
  v_lines := jsonb_array_length(p_items);
  if v_lines not between 1 and 60 then raise exception 'bad_items'; end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(e->>'id', '') !~ '^[0-9]{1,15}$'
       or coalesce(e->>'qty', '') !~ '^[1-9][0-9]?$'
  ) then raise exception 'bad_items'; end if;
  if (select count(distinct e->>'id') from jsonb_array_elements(p_items) e) <> v_lines
    then raise exception 'bad_items'; end if;

  select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name_ku, 'name_ar', m.name_ar, 'qty', (e.v->>'qty')::int, 'price', m.price) order by e.n),
         sum(m.price * (e.v->>'qty')::int)
    into v_items, v_total
    from jsonb_array_elements(p_items) with ordinality e(v, n)
    join public.menu_items m on m.id = (e.v->>'id')::bigint and m.active and m.category_id is not null;
  if v_items is null or jsonb_array_length(v_items) <> v_lines then raise exception 'item_unavailable'; end if;

  -- سنووری خێرایی. IP تەنها بە هاش هەڵدەگیرێت؛ سنوورەکەی فراوانە چونکە هێڵی مۆبایل IP هاوبەش بەکاردەهێنن.
  v_ip := md5('manaqish:' || coalesce(nullif(current_setting('request.headers', true), '')::jsonb->>'cf-connecting-ip', 'unknown'));
  perform pg_advisory_xact_lock(hashtextextended(v_ip, 2));
  perform pg_advisory_xact_lock(hashtextextended(v_phone, 3));
  if (select count(*) from public.orders o where o.customer_phone = v_phone and o.created_at > now() - interval '10 minutes') >= 4
     or (select count(*) from private.order_sources s where s.ip_hash = v_ip and s.created_at > now() - interval '10 minutes') >= 20
    then raise exception 'rate_limited'; end if;
  delete from private.order_sources where created_at < now() - interval '1 day';

  insert into public.orders (customer_name, customer_phone, customer_address, note, items, total, status, client_token)
  values (v_name, v_phone, 'https://www.google.com/maps?q=' || p_lat::numeric || ',' || p_lng::numeric, v_note, v_items, v_total, 'pending', p_token)
  returning * into v_order;
  insert into private.order_sources (order_id, ip_hash) values (v_order.id, v_ip);

  return jsonb_build_object('id', v_order.id, 'total', v_order.total, 'items', v_order.items);
end $$;
revoke all on function public.place_order(uuid,text,text,double precision,double precision,text,jsonb) from public;
grant execute on function public.place_order(uuid,text,text,double precision,double precision,text,jsonb) to anon, authenticated;

-- دەسەڵاتی بەڕێوەبەر
create policy "admin insert categories" on public.menu_categories for insert to authenticated with check ((select private.is_admin()));
create policy "admin update categories" on public.menu_categories for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete categories" on public.menu_categories for delete to authenticated using ((select private.is_admin()));
create policy "admin insert items" on public.menu_items for insert to authenticated with check ((select private.is_admin()));
create policy "admin update items" on public.menu_items for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete items" on public.menu_items for delete to authenticated using ((select private.is_admin()));
create policy "admin read orders" on public.orders for select to authenticated using ((select private.is_admin()));
create policy "admin update orders" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin read menu images" on storage.objects for select to authenticated using (bucket_id = 'menu-images' and (select private.is_admin()));
create policy "admin upload menu images" on storage.objects for insert to authenticated with check (bucket_id = 'menu-images' and (select private.is_admin()));

-- پینگی ڕۆژانە بۆ keepalive تا پڕۆژەکە نەوەستێت
create function public.ping() returns text
language sql volatile security invoker set search_path = '' as $$ select 'ok ' || count(*) from public.menu_categories; $$;
revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
