-- ئەگەر لۆکەیشن نەدۆزرایەوە، کڕیار دەتوانێت ناونیشان بە نووسین بنێرێت (p_address).
-- لاپەڕە کۆنەکان بەبێ p_address هەر کار دەکەن.
drop function public.place_order(uuid,text,text,double precision,double precision,text,jsonb);

create function public.place_order(
  p_token uuid, p_name text, p_phone text,
  p_lat double precision, p_lng double precision, p_note text, p_items jsonb,
  p_address text default null
) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'));
  v_note text := btrim(coalesce(p_note, ''));
  v_phone text := regexp_replace(translate(coalesce(p_phone, ''), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789'), '[^0-9]', '', 'g');
  v_addr text := btrim(regexp_replace(coalesce(p_address, ''), '[[:space:][:cntrl:]]+', ' ', 'g'));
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
  if p_lat is not null and p_lng is not null then
    if not (p_lat between -90 and 90) or not (p_lng between -180 and 180) then raise exception 'bad_location'; end if;
    v_addr := 'https://www.google.com/maps?q=' || p_lat::numeric || ',' || p_lng::numeric;
  elsif char_length(v_addr) not between 5 and 200 then
    raise exception 'bad_location';
  end if;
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
  values (v_name, v_phone, v_addr, v_note, v_items, v_total, 'pending', p_token)
  returning * into v_order;
  insert into private.order_sources (order_id, ip_hash) values (v_order.id, v_ip);

  return jsonb_build_object('id', v_order.id, 'total', v_order.total, 'items', v_order.items);
end $$;
revoke all on function public.place_order(uuid,text,text,double precision,double precision,text,jsonb,text) from public;
grant execute on function public.place_order(uuid,text,text,double precision,double precision,text,jsonb,text) to anon, authenticated;
notify pgrst, 'reload schema';
