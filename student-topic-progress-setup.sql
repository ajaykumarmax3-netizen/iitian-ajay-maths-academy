-- Run the entire file once after chapter-structure-setup.sql (PostgreSQL 15+).
-- Adds private self-reported topic progress; no existing records are changed.
begin;
create table if not exists public.student_topic_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course text not null check (course in ('class11','class12','jee')),
  topic text not null check (char_length(topic) between 1 and 120),
  section_id uuid not null,
  completed boolean not null default false,
  last_visited_at timestamptz not null default now(),
  primary key (user_id, section_id),
  constraint student_topic_progress_section_fk foreign key (course, topic, section_id)
    references public.academy_chapter_sections(course, topic, id) on delete cascade
);
create index if not exists student_topic_progress_resume_idx
  on public.student_topic_progress(user_id, course, last_visited_at desc);
create index if not exists student_topic_progress_section_idx on public.student_topic_progress(section_id);
alter table public.student_topic_progress enable row level security;
revoke all on table public.student_topic_progress from public, anon, authenticated;
grant select, insert, update on table public.student_topic_progress to authenticated;
-- Replace only these policies, not student records.
drop policy if exists topic_progress_select_own on public.student_topic_progress;
create policy topic_progress_select_own on public.student_topic_progress
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists topic_progress_insert_own on public.student_topic_progress;
create policy topic_progress_insert_own on public.student_topic_progress
  for insert to authenticated with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.academy_materials m
      where m.section_id=student_topic_progress.section_id
        and m.course=student_topic_progress.course and m.topic=student_topic_progress.topic and m.published
    )
  );
drop policy if exists topic_progress_update_own on public.student_topic_progress;
create policy topic_progress_update_own on public.student_topic_progress
  for update to authenticated using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.academy_materials m
      where m.section_id=student_topic_progress.section_id
        and m.course=student_topic_progress.course and m.topic=student_topic_progress.topic and m.published
    )
  );
-- View uses the caller's permissions and underlying RLS. Only published topics can resume.
create or replace view public.student_topic_resume
  with (security_invoker = true) as
  select p.user_id,p.course,p.topic,p.section_id,p.completed,p.last_visited_at,s.title,s.position
  from public.student_topic_progress p
  join public.academy_chapter_sections s
    on (p.course,p.topic,p.section_id)=(s.course,s.topic,s.id)
  where p.user_id=(select auth.uid())
    and exists (select 1 from public.academy_materials m where m.section_id=s.id and m.published);
revoke all on table public.student_topic_resume from public, anon, authenticated;
grant select on table public.student_topic_resume to authenticated;
commit;
select case when
  (select relrowsecurity from pg_class where oid='public.student_topic_progress'::regclass)
  and not has_table_privilege('anon','public.student_topic_progress','SELECT,INSERT,UPDATE,DELETE')
  and not has_table_privilege('authenticated','public.student_topic_progress','DELETE')
  and has_table_privilege('authenticated','public.student_topic_progress','SELECT')
  and has_table_privilege('authenticated','public.student_topic_progress','INSERT')
  and has_table_privilege('authenticated','public.student_topic_progress','UPDATE')
  and (select count(*) from pg_policies where schemaname='public' and tablename='student_topic_progress')=3
  and (select coalesce(reloptions,array[]::text[]) @> array['security_invoker=true']
       from pg_class where oid='public.student_topic_resume'::regclass)
  and not has_table_privilege('anon','public.student_topic_resume','SELECT')
  and has_table_privilege('authenticated','public.student_topic_resume','SELECT')
  and not has_table_privilege('authenticated','public.student_topic_resume','INSERT,UPDATE,DELETE')
  and exists(select 1 from pg_constraint where conrelid='public.student_topic_progress'::regclass
    and conname='student_topic_progress_section_fk' and convalidated)
  then 'PASS - Topic-wise learning progress ready'
  else 'FAIL - Review topic progress setup'
end as result;
