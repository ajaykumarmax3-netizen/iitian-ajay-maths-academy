-- IITian Ajay Maths Academy: private personalized study planner.
-- Run once in the Supabase SQL Editor (Database). Safe to rerun.
begin;
create table if not exists public.student_study_plans (
  user_id uuid not null references auth.users(id) on delete cascade,
  course text not null check (course in ('class11','class12','jee')),
  plan jsonb not null check (jsonb_typeof(plan) = 'object' and octet_length(plan::text) <= 250000),
  revision uuid not null default gen_random_uuid(),
  updated_at timestamptz not null default now(),
  primary key (user_id, course)
);
alter table public.student_study_plans enable row level security;
revoke all on public.student_study_plans from public, anon, authenticated;
grant select, insert, update, delete on public.student_study_plans to authenticated;

drop policy if exists "Own study plans select" on public.student_study_plans;
create policy "Own study plans select" on public.student_study_plans
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Own study plans insert" on public.student_study_plans;
create policy "Own study plans insert" on public.student_study_plans
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Own study plans update" on public.student_study_plans;
create policy "Own study plans update" on public.student_study_plans
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Own study plans delete" on public.student_study_plans;
create policy "Own study plans delete" on public.student_study_plans
  for delete to authenticated using ((select auth.uid()) = user_id);
commit;
select 'PASS: Study planner table and private access policies installed' as result;
