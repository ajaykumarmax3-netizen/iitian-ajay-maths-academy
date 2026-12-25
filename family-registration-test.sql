-- Run AFTER family-registration.sql. Synthetic test only: no actual users, emails,
-- or real guardian records. All temporary data and the test mode change are rolled back.
begin;
update public.academy_auth_settings set registration_mode = 'family_test' where id=1;
insert into public.academy_registration_test_emails(email)
values ('adult-smoke-test@example.invalid') on conflict do nothing;
insert into public.academy_guardian_approvals
(account_email,proof_hash,review_method,consent_version,review_reference,reviewed_by,expires_at)
values ('learner-smoke-test@example.invalid',null,'live_verified_review',
'2026-12-26-v4','test-consent-001',gen_random_uuid(),now()+interval '1 day');

-- Hosted Supabase SQL Editor cannot SET ROLE supabase_auth_admin.
-- Exercise the hook logic as the project owner; check grants and RLS metadata separately.
-- A real signup is still required to exercise the actual Auth middleware role.
do $$
declare
  ev jsonb;
  adult jsonb := '{"registration_path":"email","privacy_ack":true,"privacy_notice_version":"2026-12-26-v5","display_name":"Adult tester","course":"class11"}';
  guardian jsonb := jsonb_build_object('registration_path','email','privacy_ack',true,
    'privacy_notice_version','2026-12-26-v5',
    'display_name','Learner','course','class11');
begin
  ev := jsonb_build_object('user',jsonb_build_object('id',gen_random_uuid(),'email','adult-smoke-test@example.invalid',
    'app_metadata',jsonb_build_object('provider','email'),'user_metadata',adult));
  if public.hook_academy_before_user_created(ev) <> '{}'::jsonb then raise exception 'Approved adult failed'; end if;
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,email}','"unapproved-smoke-test@example.invalid"')) ? 'error')
    then raise exception 'Non-allowlisted adult unexpectedly accepted'; end if;
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,app_metadata,provider}','"google"')) ? 'error')
    then raise exception 'New Google account unexpectedly accepted'; end if;
  ev := jsonb_build_object('user',jsonb_build_object('id',gen_random_uuid(),'email','learner-smoke-test@example.invalid',
    'app_metadata',jsonb_build_object('provider','email'),'user_metadata',guardian));
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,email}','"different-learner@example.invalid"')) ? 'error')
    then raise exception 'Approval used for the wrong email'; end if;
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,user_metadata,privacy_ack}','false'::jsonb)) ? 'error')
    then raise exception 'Missing privacy acknowledgement accepted'; end if;
  if public.hook_academy_before_user_created(ev) <> '{}'::jsonb then raise exception 'Valid learner approval failed'; end if;
  if not(public.hook_academy_before_user_created(ev) ? 'error') then raise exception 'Consumed approval reused'; end if;
end $$;
do $$
begin
  if not has_schema_privilege('supabase_auth_admin','public','USAGE') or
     not has_function_privilege('supabase_auth_admin','public.hook_academy_before_user_created(jsonb)','EXECUTE') or
     not has_table_privilege('supabase_auth_admin','public.academy_auth_settings','SELECT') or
     not has_table_privilege('supabase_auth_admin','public.academy_registration_test_emails','SELECT') or
     not has_table_privilege('supabase_auth_admin','public.academy_guardian_approvals','SELECT') or
     not has_table_privilege('supabase_auth_admin','public.academy_guardian_approvals','UPDATE')
  then raise exception 'Required Auth hook grants missing'; end if;
  if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='academy_guardian_approvals' and c.relrowsecurity)
  then raise exception 'Guardian approval RLS is not enabled'; end if;
  if has_table_privilege('anon','public.academy_guardian_approvals','SELECT') or
     has_table_privilege('authenticated','public.academy_guardian_approvals','SELECT') or
     has_function_privilege('anon','public.academy_approve_learner_email(text,text,text,boolean)','EXECUTE')
  then raise exception 'Public approval access unexpectedly granted'; end if;
end $$;
rollback;
select 'PASS: owner-role logic and grants checks; fixtures rolled back. Real signup test still required.' as result;
