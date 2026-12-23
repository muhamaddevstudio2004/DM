-- هاوکاتکردنی Employee لەنێوان ئامێرەکاندا
-- ١) لە پڕۆژەیەکی خۆت لە Supabase: SQL Editor ← ئەمە پەیست بکە ← Run
-- ٢) Authentication ← Users ← Add user: ئیمەیڵ و وشەی نهێنی بۆ خۆت دابنێ
-- ٣) لە Employee ← ڕێکخستن ← هاوکاتکردن، هەمان ئیمەیڵ و وشەی نهێنی بنووسە
-- داتاکە پێش ناردن لە ئامێرەکەتدا کۆد دەکرێت؛ لێرە تەنها دەقی کۆدکراو هەڵدەگیرێت.

create table if not exists public.employee_vault (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  salt       text not null,
  iv         text not null,
  data       text not null check (length(data) < 20000000),
  rev        bigint not null default 1,
  updated_at timestamptz not null default now()
);

alter table public.employee_vault enable row level security;
alter table public.employee_vault force row level security;

revoke all on public.employee_vault from anon, authenticated;
grant select, insert, update on public.employee_vault to authenticated;

drop policy if exists "own vault: read"   on public.employee_vault;
drop policy if exists "own vault: create" on public.employee_vault;
drop policy if exists "own vault: change" on public.employee_vault;

create policy "own vault: read" on public.employee_vault
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own vault: create" on public.employee_vault
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own vault: change" on public.employee_vault
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
