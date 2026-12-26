-- IITian Ajay Maths Academy: read-only aggregate analytics.
-- Run once in the academy's Supabase SQL Editor (Database). Safe to rerun.
-- No user records, roles, policies, registrations or files are modified.
begin;

create or replace function public.academy_admin_analytics()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $analytics$
declare
  requester uuid := auth.uid();
  as_of timestamptz := now();
  today_ist date := (as_of at time zone 'Asia/Kolkata')::date;
  snapshot jsonb;
begin
  -- Do not rely on frontend visibility. Enforce the existing admin membership
  -- on every RPC call before the function reads any private learning records.
  if requester is null or not exists (
    select 1 from public.academy_admins a where a.user_id = requester
  ) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  with learners as (
    select u.id, u.created_at, u.email_confirmed_at
    from auth.users u
    where not exists (select 1 from public.academy_admins a where a.user_id = u.id)
  ),
  profiles as (
    select l.id, p.course from learners l
    left join public.student_profiles p on p.user_id = l.id
  ),
  lessons as (
    select x.user_id, x.course, x.completed_at
    from public.student_lessons x join learners l on l.id = x.user_id
  ),
  attempts as (
    select x.user_id, x.course, x.attempt_mode, x.score, x.total, x.created_at
    from public.student_quiz_attempts x join learners l on l.id = x.user_id
  ),
  events as (
    select user_id, completed_at as event_at from lessons
    union all
    select user_id, created_at as event_at from attempts
  ),
  account_totals as (
    select count(*) as registered,
      count(*) filter (where email_confirmed_at is not null) as verified,
      count(*) filter (where email_confirmed_at is null) as pending,
      count(*) filter (where created_at >= as_of - interval '7 days') as new_7d
    from learners
  ),
  activity_totals as (
    select count(distinct user_id) filter (where event_at >= as_of - interval '7 days') as active_7d,
      count(distinct user_id) filter (where event_at >= as_of - interval '30 days') as active_30d
    from events
  ),
  attempt_totals as (
    select count(*) as attempts_total,
      count(*) filter (where attempt_mode = 'practice') as practice_total,
      count(*) filter (where attempt_mode = 'test') as test_total,
      -- Avoid disclosing score statistics for tiny learner groups.
      case when count(distinct user_id) >= 5
      then round(avg(100.0 * score / nullif(total, 0)), 1) else null end as avg_score
    from attempts
  ),
  question_totals as (
    select count(*) filter (where published) as questions_published,
      count(*) filter (where not published) as questions_draft
    from public.academy_questions
  ),
  material_totals as (
    select count(*) filter (where published) as materials_published,
      count(*) filter (where not published) as materials_draft,
      count(*) filter (where published and kind = 'video') as videos_published,
      count(*) filter (where published and kind = 'pdf') as pdf_materials_published
    from public.academy_materials
  ),
  course_names as (
    select * from (values ('class11',1),('class12',2),('jee',3),('unassigned',4)) c(course,position)
  ),
  course_profiles as (
    select coalesce(course,'unassigned') as course, count(*) as registered
    from profiles group by coalesce(course,'unassigned')
  ),
  course_lessons as (
    select course, count(*) as completed_chapters from lessons group by course
  ),
  course_attempts as (
    select course, count(*) as attempts,
      count(*) filter (where attempt_mode='practice') as practice,
      count(*) filter (where attempt_mode='test') as tests
    from attempts group by course
  ),
  courses as (
    select c.course,c.position,
      coalesce(p.registered,0) as registered,
      coalesce(l.completed_chapters,0) as completed_chapters,
      coalesce(a.attempts,0) as attempts,
      coalesce(a.practice,0) as practice,
      coalesce(a.tests,0) as tests
    from course_names c
    left join course_profiles p on p.course = c.course
    left join course_lessons l on l.course = c.course
    left join course_attempts a on a.course = c.course
  ),
  days as (
    select today_ist - g.day_offset as day
    from generate_series(0,13) as g(day_offset)
  ),
  daily_signups as (
    select (created_at at time zone 'Asia/Kolkata')::date as day, count(*) as signups
    from learners
    where created_at >= ((today_ist-13)::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  daily_lessons as (
    select (completed_at at time zone 'Asia/Kolkata')::date as day, count(*) as chapters
    from lessons
    where completed_at >= ((today_ist-13)::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  daily_attempts as (
    select (created_at at time zone 'Asia/Kolkata')::date as day,
      count(*) filter (where attempt_mode='practice') as practice,
      count(*) filter (where attempt_mode='test') as tests
    from attempts
    where created_at >= ((today_ist-13)::timestamp at time zone 'Asia/Kolkata')
    group by 1
  ),
  daily as (
    select d.day, coalesce(s.signups,0) as signups, coalesce(l.chapters,0) as chapters,
      coalesce(a.practice,0) as practice, coalesce(a.tests,0) as tests
    from days d
    left join daily_signups s using(day)
    left join daily_lessons l using(day)
    left join daily_attempts a using(day)
  )
  select jsonb_build_object(
    'as_of', as_of,
    'accounts', to_jsonb(account_totals),
    'activity', to_jsonb(activity_totals),
    'completed_chapters', (select count(*) from lessons),
    'attempts', to_jsonb(attempt_totals),
    'questions', to_jsonb(question_totals),
    'materials', to_jsonb(material_totals),
    'courses', (select jsonb_agg(to_jsonb(c) - 'position' order by c.position) from courses c),
    'daily', (select jsonb_agg(to_jsonb(d) order by d.day) from daily d)
  )
  into snapshot
  from account_totals cross join activity_totals cross join attempt_totals
  cross join question_totals cross join material_totals;

  return snapshot;
end;
$analytics$;

-- API execution is available only to authenticated callers; the function itself
-- additionally requires an existing academy_admins membership. No table grants
-- or RLS policies are added or weakened.
revoke all on function public.academy_admin_analytics() from public, anon, authenticated;
grant execute on function public.academy_admin_analytics() to authenticated;

-- Verify the effective role grants before committing. No SET ROLE required.
do $check$
begin
  if has_function_privilege('anon','public.academy_admin_analytics()','EXECUTE') then
    raise exception 'Analytics setup failed: anonymous execution is allowed';
  end if;
  if not has_function_privilege('authenticated','public.academy_admin_analytics()','EXECUTE') then
    raise exception 'Analytics setup failed: authenticated execute grant is missing';
  end if;
  -- In the SQL editor there is normally no signed-in learner JWT.
  -- If so, verify the actual function refuses the call.
  if auth.uid() is null then
    begin
      perform public.academy_admin_analytics();
      raise exception 'Analytics setup failed: missing identity was accepted';
    exception when insufficient_privilege then
      null;
    end;
  end if;
end;
$check$;

commit;
select 'PASS: admin analytics setup ready' as result;
