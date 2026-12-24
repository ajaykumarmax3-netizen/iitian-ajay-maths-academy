-- IITian Ajay Maths Academy: private student portal
-- Run once in the SQL Editor of the academy's Supabase project.
begin;
create table if not exists public.student_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  course text not null check (course in ('class11','class12','jee')),
  created_at timestamptz not null default now()
);
create table if not exists public.student_lessons (
  user_id uuid not null references auth.users(id) on delete cascade,
  course text not null check (course in ('class11','class12','jee')),
  topic text not null check (char_length(topic) between 1 and 120),
  completed_at timestamptz not null default now(),
  primary key (user_id,course,topic)
);
create table if not exists public.student_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course text not null check (course in ('class11','class12','jee')),
  score integer not null check (score >= 0),
  total integer not null check (total > 0 and total <= 100 and score <= total),
  created_at timestamptz not null default now()
);
create index if not exists student_quiz_attempts_user_created_idx on public.student_quiz_attempts(user_id,created_at desc);
alter table public.student_profiles enable row level security;
alter table public.student_lessons enable row level security;
alter table public.student_quiz_attempts enable row level security;
revoke all on public.student_profiles, public.student_lessons, public.student_quiz_attempts from anon, authenticated;
grant select, insert, update on public.student_profiles to authenticated;
grant select, insert, update, delete on public.student_lessons to authenticated;
grant select, insert on public.student_quiz_attempts to authenticated;
drop policy if exists "Academy profiles read own" on public.student_profiles;
create policy "Academy profiles read own" on public.student_profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Academy profiles insert own" on public.student_profiles;
create policy "Academy profiles insert own" on public.student_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Academy profiles update own" on public.student_profiles;
create policy "Academy profiles update own" on public.student_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Academy lessons read own" on public.student_lessons;
create policy "Academy lessons read own" on public.student_lessons for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Academy lessons insert own" on public.student_lessons;
create policy "Academy lessons insert own" on public.student_lessons for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Academy lessons update own" on public.student_lessons;
create policy "Academy lessons update own" on public.student_lessons for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Academy lessons delete own" on public.student_lessons;
create policy "Academy lessons delete own" on public.student_lessons for delete to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Academy attempts read own" on public.student_quiz_attempts;
create policy "Academy attempts read own" on public.student_quiz_attempts for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Academy attempts insert own" on public.student_quiz_attempts;
create policy "Academy attempts insert own" on public.student_quiz_attempts for insert to authenticated with check ((select auth.uid()) = user_id);
commit;
