-- Run in the academy's Supabase SQL Editor as project owner.
-- Adds content management only; existing student tables are unchanged.
begin;
create table if not exists public.academy_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.academy_admins enable row level security;
revoke all on public.academy_admins from public, anon, authenticated;
grant select on public.academy_admins to authenticated;
drop policy if exists "Admin can read own membership" on public.academy_admins;
create policy "Admin can read own membership" on public.academy_admins
  for select to authenticated using (user_id = (select auth.uid()));

create table if not exists public.academy_materials (
  id uuid primary key default gen_random_uuid(),
  course text not null check (course in ('class11','class12','jee')),
  topic text not null check (char_length(topic) between 1 and 120),
  kind text not null check (kind in ('video','notes','pdf','pyq','question')),
  title text not null check (char_length(trim(title)) between 1 and 180),
  body text not null default '' check (char_length(body) <= 20000),
  url text check (url is null or (char_length(url) <= 2048 and url ~ '^https://[^[:space:]]+$')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check (url is not null or char_length(trim(body)) > 0),
  check (kind not in ('video','pdf') or url is not null)
);
create index if not exists academy_materials_chapter_idx on public.academy_materials(course, topic, published);
alter table public.academy_materials enable row level security;
revoke all on public.academy_materials from public, anon, authenticated;
grant select on public.academy_materials to anon, authenticated;
grant insert, update, delete on public.academy_materials to authenticated;
drop policy if exists "Public can read published materials" on public.academy_materials;
create policy "Public can read published materials" on public.academy_materials
  for select to anon, authenticated using (published);
drop policy if exists "Academy admins manage materials" on public.academy_materials;
create policy "Academy admins manage materials" on public.academy_materials
  for all to authenticated
  using (exists(select 1 from public.academy_admins a where a.user_id = (select auth.uid())))
  with check (exists(select 1 from public.academy_admins a where a.user_id = (select auth.uid())));

-- Grant only to the confirmed, existing academy owner account.
do $$
declare owner_id uuid;
begin
  select id into strict owner_id from auth.users
    where lower(email) = 'iitianajaymaths@gmail.com' and email_confirmed_at is not null;
  insert into public.academy_admins(user_id) values(owner_id) on conflict do nothing;
end $$;
commit;
