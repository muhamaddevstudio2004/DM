-- Digital menus: schema, access rules and public endpoints. Nothing here is a secret.
create schema if not exists app;
revoke all on schema app from public;
grant usage on schema app to anon, authenticated, service_role;
alter default privileges in schema app revoke execute on functions from public;

-- ───────────── tables ─────────────
create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,30}$'),
  folder text not null check (folder ~ '^[A-Za-z0-9][A-Za-z0-9-]{1,30}$'),
  name text not null check (length(name) between 1 and 80),
  status text not null default 'paused' check (status in ('active', 'paused')),
  paid_until date,
  price text check (length(price) <= 60),
  note text check (length(note) <= 1000),
  rev int not null default 1,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index restaurants_folder_key on public.restaurants (lower(folder));

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  restaurant_id uuid not null unique references public.restaurants (id) on delete cascade
);

create table public.versions (
  id bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  rev int not null,
  by_dev boolean not null default false,
  created_at timestamptz not null default now(),
  data jsonb not null,
  unique (restaurant_id, rev)
);

create table public.stats (
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  day date not null,
  opens int not null default 0,
  visitors int not null default 0,
  items jsonb not null default '{}',
  primary key (restaurant_id, day)
);

create table app.developers (user_id uuid primary key references auth.users (id) on delete cascade);
create table app.invites (
  hash bytea primary key,
  kind text not null check (kind in ('dev', 'owner')),
  restaurant_id uuid references public.restaurants (id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  check ((kind = 'owner') = (restaurant_id is not null))
);
create index invites_restaurant_idx on app.invites (restaurant_id);
create table app.expected_users (email text primary key, until timestamptz not null default now() + interval '2 minutes');
create table app.heartbeat (one boolean primary key default true check (one), at timestamptz not null default now());
insert into app.heartbeat default values;

-- ───────────── who is asking? ─────────────
create function app.is_dev() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
     and exists (select 1 from app.developers d where d.user_id = (select auth.uid()));
$$;
create function app.can_edit(r uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select app.is_dev() or exists (select 1 from public.members m where m.user_id = (select auth.uid()) and m.restaurant_id = r);
$$;

-- ───────────── row security ─────────────
alter table public.restaurants enable row level security;
alter table public.members enable row level security;
alter table public.versions enable row level security;
alter table public.stats enable row level security;
alter table app.developers enable row level security;
alter table app.invites enable row level security;
alter table app.expected_users enable row level security;
alter table app.heartbeat enable row level security;

revoke all on public.restaurants, public.members, public.versions, public.stats from anon, authenticated;
grant select (id, slug, folder, name, status, rev, data, updated_at) on public.restaurants to authenticated;
grant select on public.members, public.versions, public.stats to authenticated;
grant all on public.restaurants, public.members, public.versions, public.stats to service_role;
grant all on all tables in schema app to service_role;

create policy "own restaurant or developer" on public.restaurants for select to authenticated using ((select app.is_dev()) or app.can_edit(id));
create policy "own membership or developer" on public.members for select to authenticated using (user_id = (select auth.uid()) or (select app.is_dev()));
create policy "own versions or developer" on public.versions for select to authenticated using ((select app.is_dev()) or app.can_edit(restaurant_id));
create policy "own stats or developer" on public.stats for select to authenticated using ((select app.is_dev()) or app.can_edit(restaurant_id));

-- ───────────── is this menu valid? ─────────────
create function app.three(v jsonb, need boolean, most int) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'array' and jsonb_array_length(v) = 3 then
    (select bool_and(jsonb_typeof(e) = 'string' and length(e #>> '{}') <= most) from jsonb_array_elements(v) e)
    and (not need or length(btrim(v ->> 0)) > 0)
  else false end;
$$;
create function app.good_price(v jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case jsonb_typeof(v)
    when 'number' then v::text ~ '^[0-9]{1,8}$'
    when 'array' then jsonb_array_length(v) between 2 and 4 and (select bool_and(e::text ~ '^[0-9]{1,8}$') from jsonb_array_elements(v) e)
    else false end;
$$;
create function app.good_img(v text, rid uuid) returns boolean language sql immutable set search_path = '' as $$
  select v = '' or v ~ '^lib/[a-z0-9-]{1,40}$' or v ~ ('^' || rid::text || '/[a-z0-9.-]{4,40}$');
$$;
/* an offer must really be cheaper than the menu */
create function app.cheaper(a jsonb, b jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(a) = 'number' and jsonb_typeof(b) = 'number' then (a #>> '{}')::int between 1 and (b #>> '{}')::int - 1
    when jsonb_typeof(a) = 'array' and jsonb_typeof(b) = 'array' and jsonb_array_length(a) = jsonb_array_length(b) then
      (select bool_and((a ->> i)::int between 1 and (b ->> i)::int - 1) from generate_series(0, jsonb_array_length(a) - 1) i)
    else false end;
$$;
create function app.check_menu(d jsonb, rid uuid) returns void language plpgsql immutable set search_path = '' as $$
declare c jsonb; m jsonb; k jsonb; n int := 0; ids text[] := '{}'; x text; prices jsonb := '{}'; usual bigint; one jsonb;
begin
  if jsonb_typeof(d) is distinct from 'object' or length(d::text) > 200000 then raise exception 'bad_menu' using errcode = 'P0001'; end if;
  if not app.three(d -> 'name', true, 60) or not app.three(d -> 'slogan', false, 90) then raise exception 'bad_name'; end if;
  k := d -> 'theme';
  if jsonb_typeof(k) is distinct from 'array' or jsonb_array_length(k) <> 4 or exists (select 1 from jsonb_array_elements_text(k) e where e !~ '^#[0-9a-f]{6}$') then raise exception 'bad_theme'; end if;
  k := d -> 'contact';
  if jsonb_typeof(k) is distinct from 'object' or not app.three(k -> 'city', false, 60) or not app.three(k -> 'street', false, 90)
     or jsonb_typeof(k -> 'phones') is distinct from 'array' or jsonb_array_length(k -> 'phones') > 4
     or exists (select 1 from jsonb_array_elements_text(k -> 'phones') e where e !~ '^[0-9 +]{6,20}$')
     or coalesce(k ->> 'tiktok', '') !~ '^[A-Za-z0-9_.]{0,30}$'
     or coalesce(k ->> 'map', '') !~ '^(https://[^\s"<>]{3,})?$' or length(coalesce(k ->> 'map', '')) > 500
     or coalesce(k ->> 'open', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or coalesce(k ->> 'close', '') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  then raise exception 'bad_contact'; end if;
  foreach x in array array['logo', 'icon', 'og'] loop
    if not app.good_img(coalesce(d ->> x, ''), rid) then raise exception 'bad_image'; end if;
  end loop;
  if jsonb_typeof(d -> 'cats') is distinct from 'array' or jsonb_array_length(d -> 'cats') not between 1 and 30 then raise exception 'bad_cats'; end if;
  for c in select * from jsonb_array_elements(d -> 'cats') loop
    if coalesce(c ->> 'id', '') !~ '^[a-z0-9-]{1,20}$' or not app.three(c -> 'name', true, 40) or jsonb_typeof(c -> 'items') is distinct from 'array' then raise exception 'bad_cats'; end if;
    for m in select * from jsonb_array_elements(c -> 'items') loop
      n := n + 1; x := coalesce(m ->> 'id', '');
      if x !~ '^[a-z0-9-]{1,40}$' or x = any (ids) then raise exception 'bad_item'; end if;
      ids := ids || x;
      if not app.three(m -> 'name', true, 80) then raise exception 'bad_item_name'; end if;
      if not app.good_price(m -> 'price') then raise exception 'bad_price'; end if;
      prices := prices || jsonb_build_object(x, m -> 'price');
      if not app.good_img(coalesce(m ->> 'img', ''), rid) or coalesce(m ->> 'img', '') = '' then raise exception 'bad_image'; end if;
      if coalesce(m ->> 'color', '') !~ '^[0-3]$' then raise exception 'bad_item'; end if;
      if m ? 'sizes' then
        if jsonb_typeof(m -> 'sizes') <> 'array' or jsonb_typeof(m -> 'price') <> 'array' or jsonb_array_length(m -> 'sizes') <> jsonb_array_length(m -> 'price')
           or exists (select 1 from jsonb_array_elements(m -> 'sizes') e where not app.three(e, true, 30)) then raise exception 'bad_sizes'; end if;
      end if;
    end loop;
  end loop;
  if n not between 1 and 300 then raise exception 'no_items'; end if;
  k := coalesce(d -> 'options', '{}');
  if jsonb_typeof(k) <> 'object' or coalesce(k ->> 'look', '') not in ('', 'grill') or coalesce(k ->> 'media', '') !~ '^[a-z0-9-]{0,30}$'
     or coalesce(k ->> 'intro', '') !~ ('^(' || rid::text || '/[a-z0-9]{6,20})?$') or coalesce(k ->> 'scroll', '') !~ ('^(' || rid::text || '/[a-z0-9]{6,20})?$')
     or coalesce(k ->> 'frames', '28') !~ '^[0-9]{1,2}$' or (k ? 'film' and not app.three(k -> 'film', false, 40)) then raise exception 'bad_options'; end if;
  if d ? 'offers' then
    if jsonb_typeof(d -> 'offers') <> 'array' or jsonb_array_length(d -> 'offers') > 30 then raise exception 'bad_offer'; end if;
    for m in select * from jsonb_array_elements(d -> 'offers') loop
      x := coalesce(m ->> 'id', '');
      if x !~ '^[a-z0-9-]{1,40}$' or x = any (ids) or coalesce(m ->> 'until', '') !~ '^([0-9]{4}-[0-9]{2}-[0-9]{2})?$' then raise exception 'bad_offer'; end if;
      ids := ids || x;
      if m ->> 'kind' = 'cut' then
        if not app.good_price(m -> 'price') or not prices ? coalesce(m ->> 'item', '') or not app.cheaper(m -> 'price', prices -> (m ->> 'item')) then raise exception 'bad_offer'; end if;
      elsif m ->> 'kind' = 'pack' then
        if not app.three(m -> 'name', false, 80) or coalesce(m ->> 'color', '') !~ '^[0-3]$' or coalesce(m ->> 'img', '') = '' or not app.good_img(m ->> 'img', rid)
           or jsonb_typeof(m -> 'price') is distinct from 'number' or not app.good_price(m -> 'price') or jsonb_typeof(m -> 'items') is distinct from 'array' or jsonb_array_length(m -> 'items') not between 1 and 8 then raise exception 'bad_offer'; end if;
        usual := 0;
        for k in select * from jsonb_array_elements(m -> 'items') loop
          one := prices -> coalesce(k ->> 'id', '');
          if one is null or coalesce(k ->> 'n', '') !~ '^[1-9]$' then raise exception 'bad_offer'; end if;
          if jsonb_typeof(one) = 'array' then one := one -> coalesce(nullif(k ->> 's', ''), '0')::int; end if;
          if one is null then raise exception 'bad_offer'; end if;
          usual := usual + (one #>> '{}')::bigint * (k ->> 'n')::int;
        end loop;
        if (m ->> 'price')::bigint not between 1 and usual - 1 then raise exception 'bad_offer'; end if;
      else raise exception 'bad_offer'; end if;
    end loop;
  end if;
end $$;

-- ───────────── public endpoints (thin wrappers; the work is in the private schema) ─────────────
create function app.menu_read(s text) returns jsonb language sql stable security definer set search_path = '' as $$
  select case when r.status = 'active' then jsonb_build_object('status', 'active', 'rev', r.rev, 'data', r.data)
              else jsonb_build_object('status', r.status, 'name', r.data -> 'name', 'phones', r.data #> '{contact,phones}') end
  from public.restaurants r where r.slug = s;
$$;
create function public.menu(s text) returns jsonb language sql stable set search_path = '' as $$ select app.menu_read(s) $$;

create function app.hit_write(s text, fresh boolean, seen text[]) returns void language plpgsql security definer set search_path = '' as $$
declare r record; today date := (now() at time zone 'Asia/Baghdad')::date; good text[];
begin
  select id, data into r from public.restaurants where slug = s and status = 'active';
  if not found then return; end if;
  select coalesce(array_agg(distinct m ->> 'id'), '{}') into good
    from (select jsonb_array_elements(c -> 'items') m from jsonb_array_elements(r.data -> 'cats') c union all select jsonb_array_elements(coalesce(r.data -> 'offers', '[]'))) q where m ->> 'id' = any (seen[1:60]);
  insert into public.stats as t (restaurant_id, day, opens, visitors, items)
    values (r.id, today, (seen is null)::int, (seen is null and fresh)::int, coalesce((select jsonb_object_agg(g, 1) from unnest(good) g), '{}'))
  on conflict (restaurant_id, day) do update set
    opens = t.opens + excluded.opens, visitors = t.visitors + excluded.visitors,
    items = t.items || coalesce((select jsonb_object_agg(g, coalesce((t.items ->> g)::int, 0) + 1) from unnest(good) g), '{}');
end $$;
create function public.hit(s text, fresh boolean default false, seen text[] default null) returns void language sql set search_path = '' as $$ select app.hit_write(s, fresh, seen) $$;

create function app.beat() returns void language sql security definer set search_path = '' as $$
  update app.heartbeat set at = now() where at < now() - interval '10 minutes';
$$;
create function public.ping() returns text language sql set search_path = '' as $$ select app.beat(); select 'ok'::text $$;

-- ───────────── signed-in endpoints ─────────────
create function app.me_read() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'dev', app.is_dev(),
    'devAccount', exists (select 1 from app.developers where user_id = auth.uid()),
    'restaurant', (select restaurant_id from public.members where user_id = auth.uid()));
$$;
create function public.me() returns jsonb language sql stable set search_path = '' as $$ select app.me_read() $$;

/* publish: checks who, checks nobody else published meanwhile, checks the menu, keeps the last 120 versions */
create function app.publish_write(r uuid, base int, d jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare old record; dev boolean := app.is_dev(); nr int;
begin
  if not app.can_edit(r) then raise exception 'not_allowed' using errcode = '42501'; end if;
  select rev, data into old from public.restaurants where id = r for update;
  if old.rev <> base then raise exception 'changed_elsewhere'; end if;
  if not dev then d := (d - 'theme' - 'options') || jsonb_build_object('theme', old.data -> 'theme', 'options', old.data -> 'options'); end if;
  perform app.check_menu(d, r);
  nr := base + 1;
  update public.restaurants set data = d, rev = nr, name = d #>> '{name,0}', updated_at = now() where id = r;
  insert into public.versions (restaurant_id, rev, by_dev, data) values (r, nr, dev, d);
  delete from public.versions v where v.restaurant_id = r and v.rev <= nr - 120;
  return nr;
end $$;
create function public.publish(r uuid, base int, d jsonb) returns int language sql set search_path = '' as $$ select app.publish_write(r, base, d) $$;

/* developer only: list with money and storage, invite link, settings */
create function app.overview_read() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.is_dev() then raise exception 'not_allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'db', pg_catalog.pg_database_size(current_database()),
    'files', (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o where o.bucket_id in ('menu', 'films')),
    'ping', (select h.at from app.heartbeat h),
    'list', (select coalesce(jsonb_agg(x order by x.created_at, x.slug), '[]') from (
      select r.id, r.slug, r.folder, r.name, r.status, r.paid_until, r.price, r.note, r.rev, r.updated_at, r.created_at,
        exists (select 1 from public.members m where m.restaurant_id = r.id) as owner,
        r.data -> 'theme' as theme, r.data ->> 'logo' as logo, r.data -> 'options' as options,
        (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o where o.bucket_id in ('menu', 'films') and o.name like r.id::text || '/%') as files,
        (select coalesce(sum(pg_catalog.pg_column_size(v.data)), 0) from public.versions v where v.restaurant_id = r.id) as db,
        (select coalesce(sum(s.opens), 0) from public.stats s where s.restaurant_id = r.id and s.day > current_date - 30) as opens
      from public.restaurants r) x));
end $$;
create function public.overview() returns jsonb language sql stable set search_path = '' as $$ select app.overview_read() $$;

create function app.invite_new(r uuid) returns text language plpgsql security definer set search_path = '' as $$
declare t text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if not app.is_dev() then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from app.invites where restaurant_id = r or expires_at < now();
  insert into app.invites (hash, kind, restaurant_id, expires_at) values (extensions.digest(t, 'sha256'), 'owner', r, now() + interval '7 days');
  return t;
end $$;
create function public.invite(r uuid) returns text language sql set search_path = '' as $$ select app.invite_new(r) $$;

create function app.settings_write(r uuid, new_status text, until date, cost text, memo text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_dev() then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.restaurants set status = new_status, paid_until = until, price = nullif(cost, ''), note = nullif(memo, '') where id = r;
end $$;
create function public.settings(r uuid, new_status text, until date, cost text, memo text) returns void language sql set search_path = '' as $$ select app.settings_write(r, new_status, until, cost, memo) $$;

/* images no longer used by the live menu or any kept version, older than a day */
create function app.unused_read(r uuid) returns text[] language plpgsql stable security definer set search_path = '' as $$
begin
  if not app.can_edit(r) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return (select coalesce(array_agg(o.name), '{}') from storage.objects o
    where o.bucket_id = 'menu' and o.name like r::text || '/%' and o.created_at < now() - interval '1 day'
      and not exists (select 1 from public.versions v where v.restaurant_id = r and v.data::text like '%' || split_part(o.name, '/', 1) || '/' || split_part(o.name, '/', 2) || '"%')
      and not exists (select 1 from public.restaurants x where x.id = r and x.data::text like '%' || split_part(o.name, '/', 1) || '/' || split_part(o.name, '/', 2) || '"%'));
end $$;
create function public.unused(r uuid) returns text[] language sql stable set search_path = '' as $$ select app.unused_read(r) $$;

-- ───────────── only the server function (service_role) ─────────────
create function public.svc_claim(token text) returns jsonb language plpgsql set search_path = '' as $$
declare i record;
begin
  update app.invites set used_at = now() where hash = extensions.digest(token, 'sha256') and used_at is null and expires_at > now() returning kind, restaurant_id into i;
  if not found then return null; end if;
  return jsonb_build_object('kind', i.kind, 'restaurant', i.restaurant_id, 'slug', (select slug from public.restaurants where id = i.restaurant_id),
    'user', (select user_id from public.members where restaurant_id = i.restaurant_id));
end $$;
create function public.svc_unclaim(token text) returns void language sql set search_path = '' as $$ update app.invites set used_at = null where hash = extensions.digest(token, 'sha256') $$;
create function public.svc_expect(mail text) returns void language sql set search_path = '' as $$
  insert into app.expected_users (email) values (lower(mail)) on conflict (email) do update set until = now() + interval '2 minutes' $$;
create function public.svc_role(kind text, who uuid, r uuid) returns void language plpgsql set search_path = '' as $$
begin
  if kind = 'dev' then insert into app.developers values (who) on conflict do nothing;
  else insert into public.members values (who, r) on conflict (restaurant_id) do update set user_id = excluded.user_id; end if;
end $$;
create function public.svc_check(d jsonb, r uuid) returns void language sql set search_path = '' as $$ select app.check_menu(d, r) $$;
create function app.end_sessions(who uuid) returns void language sql security definer set search_path = '' as $$ delete from auth.sessions where user_id = who $$;
create function public.svc_signout(who uuid) returns void language sql set search_path = '' as $$ select app.end_sessions(who) $$;

-- ───────────── nobody can create an account by themselves ─────────────
create function app.only_expected_users() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from app.expected_users where email = lower(new.email) and until > now();
  if not found then raise exception 'signups are closed' using errcode = '42501'; end if;
  return new;
end $$;
create trigger only_expected_users before insert on auth.users for each row execute function app.only_expected_users();

-- ───────────── who may call what ─────────────
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function public.menu(text), public.hit(text, boolean, text[]), public.ping() to anon, authenticated;
grant execute on function app.menu_read(text), app.hit_write(text, boolean, text[]), app.beat() to anon, authenticated;
grant execute on function public.me(), public.publish(uuid, int, jsonb), public.overview(), public.invite(uuid), public.settings(uuid, text, date, text, text), public.unused(uuid) to authenticated;
grant execute on function app.me_read(), app.publish_write(uuid, int, jsonb), app.overview_read(), app.invite_new(uuid), app.settings_write(uuid, text, date, text, text), app.unused_read(uuid), app.is_dev(), app.can_edit(uuid) to authenticated;
grant execute on function public.svc_claim(text), public.svc_unclaim(text), public.svc_expect(text), public.svc_role(text, uuid, uuid), public.svc_check(jsonb, uuid), public.svc_signout(uuid) to service_role;
grant execute on function app.check_menu(jsonb, uuid), app.cheaper(jsonb, jsonb), app.three(jsonb, boolean, int), app.good_price(jsonb), app.good_img(text, uuid), app.end_sessions(uuid) to service_role;

-- ───────────── images ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('menu', 'menu', true, 716800, array['image/webp', 'image/png', 'image/jpeg']);
/* path: <restaurant>/<image>/<l|s|b|t>.webp or <restaurant>/<file>; at most 80 MB each. p.webp and 00.webp…: pictures of the films, developer only */
create function app.can_upload(path text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare r uuid;
begin
  if path !~ '^[0-9a-f-]{36}/[a-z0-9]{6,20}(/([lsbtp]|[0-9]{2})\.webp|\.(webp|png|jpg))$' then return false; end if;
  if path ~ '/(p|[0-9]{2})\.webp$' and not app.is_dev() then return false; end if;
  r := split_part(path, '/', 1)::uuid;
  return app.can_edit(r) and exists (select 1 from public.restaurants x where x.id = r)
    and (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o where o.bucket_id = 'menu' and o.name like r::text || '/%') < 80 * 1048576;
end $$;
create function app.can_touch(path text) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if path !~ '^[0-9a-f-]{36}/' then return false; end if;
  return app.can_edit(split_part(path, '/', 1)::uuid);
end $$;
revoke execute on function app.can_upload(text), app.can_touch(text) from public, anon;
grant execute on function app.can_upload(text), app.can_touch(text) to authenticated;
create policy "menu images: add to own restaurant" on storage.objects for insert to authenticated with check (bucket_id = 'menu' and app.can_upload(name));
create policy "menu images: see own" on storage.objects for select to authenticated using (bucket_id = 'menu' and app.can_touch(name));
create policy "menu images: delete own" on storage.objects for delete to authenticated using (bucket_id = 'menu' and app.can_touch(name));

/* films of the first screen: <restaurant>/<id>.mp4, only the developer adds or removes them */
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('films', 'films', true, 6291456, array['video/mp4']);
create function app.can_film(path text) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if path !~ '^[0-9a-f-]{36}/[a-z0-9]{6,20}\.mp4$' then return false; end if;
  return app.is_dev() and exists (select 1 from public.restaurants x where x.id = split_part(path, '/', 1)::uuid);
end $$;
revoke execute on function app.can_film(text) from public, anon;
grant execute on function app.can_film(text) to authenticated;
create policy "films: developer adds" on storage.objects for insert to authenticated with check (bucket_id = 'films' and app.can_film(name));
create policy "films: developer sees" on storage.objects for select to authenticated using (bucket_id = 'films' and app.can_film(name));
create policy "films: developer deletes" on storage.objects for delete to authenticated using (bucket_id = 'films' and app.can_film(name));

-- ───────────── folders in the repository: made by .github/workflows/menus.yml, which needs no key ─────────────
create table app.gone (id uuid primary key, folder text not null, at timestamptz not null default now());
alter table app.gone enable row level security;
grant all on app.gone to service_role;
create function app.remember_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into app.gone (id, folder) values (old.id, old.folder) on conflict do nothing; return old; end $$;
create trigger remember_gone after delete on public.restaurants for each row execute function app.remember_gone();
/* what a link preview needs; a closed menu shows neither dishes nor contact details */
create function app.sites_read() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'list', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'slug', r.slug, 'folder', r.folder,
      'data', case when r.status = 'active' then r.data else r.data - 'cats' - 'contact' end) order by r.created_at), '[]') from public.restaurants r),
    'gone', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'folder', g.folder)), '[]') from app.gone g));
$$;
create function public.sites() returns jsonb language sql stable set search_path = '' as $$ select app.sites_read() $$;
revoke execute on function app.remember_gone(), app.sites_read(), public.sites() from public, anon, authenticated;
grant execute on function app.sites_read(), public.sites() to anon, authenticated;
