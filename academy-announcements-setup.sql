-- Run as project owner in the Supabase SQL Editor. No existing student records are modified.
begin;
create table if not exists public.academy_announcements (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(trim(title)) between 1 and 140),
 message text not null check (char_length(trim(message)) between 1 and 3000),
 audience text not null default 'all' check (audience in ('all','class11','class12','jee')),
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.academy_announcements enable row level security;
revoke all on public.academy_announcements from public, anon, authenticated;
grant select on public.academy_announcements to anon, authenticated;
grant insert, update, delete on public.academy_announcements to authenticated;
drop policy if exists "Public reads published announcements" on public.academy_announcements;
create policy "Public reads published announcements" on public.academy_announcements
 for select to anon, authenticated using (published);
drop policy if exists "Academy admins manage announcements" on public.academy_announcements;
create policy "Academy admins manage announcements" on public.academy_announcements
 for all to authenticated
 using (exists (select 1 from public.academy_admins a where a.user_id=(select auth.uid())))
 with check (exists (select 1 from public.academy_admins a where a.user_id=(select auth.uid())));
create index if not exists academy_announcements_published_idx on public.academy_announcements(published,created_at desc);
commit;
select case when c.relrowsecurity and not has_table_privilege('anon','public.academy_announcements','INSERT')
 and not has_table_privilege('anon','public.academy_announcements','UPDATE')
 and not has_table_privilege('anon','public.academy_announcements','DELETE')
 then 'PASS: announcements RLS enabled; anonymous writes denied' else 'FAIL: check permissions' end as result
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname='academy_announcements';
