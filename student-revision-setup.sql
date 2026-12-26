-- IITian Ajay Maths Academy · private bookmarks and revision lists
-- Run once in the Supabase SQL editor. Safe to run again.
-- Creates only two new tables; does not modify login, progress or test scores.
begin;

create table if not exists public.student_question_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.academy_questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, question_id)
);
create table if not exists public.student_question_review (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.academy_questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, question_id)
);
create index if not exists student_question_bookmarks_created_idx
  on public.student_question_bookmarks (user_id, created_at desc, question_id);
create index if not exists student_question_review_created_idx
  on public.student_question_review (user_id, created_at desc, question_id);

alter table public.student_question_bookmarks enable row level security;
alter table public.student_question_review enable row level security;
revoke all on public.student_question_bookmarks, public.student_question_review from public, anon, authenticated;
grant select, insert, delete on public.student_question_bookmarks, public.student_question_review to authenticated;

drop policy if exists "Read own bookmarks" on public.student_question_bookmarks;
create policy "Read own bookmarks" on public.student_question_bookmarks
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own bookmarks" on public.student_question_bookmarks;
create policy "Create own bookmarks" on public.student_question_bookmarks
  for insert to authenticated with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.academy_questions q
      where q.id = student_question_bookmarks.question_id and q.published
    )
  );
drop policy if exists "Delete own bookmarks" on public.student_question_bookmarks;
create policy "Delete own bookmarks" on public.student_question_bookmarks
  for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Read own review questions" on public.student_question_review;
create policy "Read own review questions" on public.student_question_review
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create own review questions" on public.student_question_review;
create policy "Create own review questions" on public.student_question_review
  for insert to authenticated with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.academy_questions q
      where q.id = student_question_review.question_id and q.published
    )
  );
drop policy if exists "Delete own review questions" on public.student_question_review;
create policy "Delete own review questions" on public.student_question_review
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Validate effective permissions before committing.
do $revision_check$
declare
  t text;
begin
  foreach t in array array['public.student_question_bookmarks','public.student_question_review']
  loop
    if has_table_privilege('anon',t,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') then
      raise exception 'Unexpected anonymous access: %',t;
    end if;
    if not (has_table_privilege('authenticated',t,'SELECT') and
            has_table_privilege('authenticated',t,'INSERT') and
            has_table_privilege('authenticated',t,'DELETE'))
       or has_table_privilege('authenticated',t,'UPDATE,TRUNCATE') then
      raise exception 'Unexpected authenticated privileges: %',t;
    end if;
    if not exists(select 1 from pg_catalog.pg_class c where c.oid=t::regclass and c.relrowsecurity) then
      raise exception 'RLS missing: %',t;
    end if;
  end loop;
end;
$revision_check$;

commit;
select 'PASS: bookmark and revision setup ready' as result;
