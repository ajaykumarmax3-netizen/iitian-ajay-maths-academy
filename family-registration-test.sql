-- Run AFTER family-registration.sql. Synthetic test only: no actual users, emails,
-- or real guardian records. All temporary data and the test mode change are rolled back.
begin;
update public.academy_auth_settings set registration_mode = 'family_test' where id=1;
insert into public.academy_registration_test_emails(email)
values ('adult-smoke-test@example.invalid') on conflict do nothing;
insert into public.academy_guardian_approvals
(account_email,proof_hash,review_method,consent_version,review_reference,reviewed_by,expires_at)
values ('learner-smoke-test@example.invalid',repeat('a',64),'live_verified_review',
'2026-12-26-v3','test-consent-001',gen_random_uuid(),now()+interval '1 day');

-- Use the actual Auth hook role, exercising grants and RLS. If the managed SQL role
-- cannot SET ROLE, stop and report the permission error; do not change permissions.
set local role supabase_auth_admin;
do $$
declare
  ev jsonb;
  adult jsonb := '{"registration_path":"adult","adult_attested":true,"privacy_notice_version":"2026-12-25-v2"}';
  guardian jsonb := jsonb_build_object('registration_path','learner','guardian_approval_ack',true,
    'privacy_notice_version','2026-12-26-v3','guardian_proof',repeat('a',64),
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
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,user_metadata,guardian_proof}',to_jsonb(repeat('b',64)))) ? 'error')
    then raise exception 'Incorrect approval unexpectedly accepted'; end if;
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,email}','"different-learner@example.invalid"')) ? 'error')
    then raise exception 'Approval used for the wrong email'; end if;
  if not(public.hook_academy_before_user_created(jsonb_set(ev,'{user,user_metadata,guardian_approval_ack}','false'::jsonb)) ? 'error')
    then raise exception 'Missing approval acknowledgement accepted'; end if;
  if public.hook_academy_before_user_created(ev) <> '{}'::jsonb then raise exception 'Valid learner approval failed'; end if;
  if not(public.hook_academy_before_user_created(ev) ? 'error') then raise exception 'Consumed approval reused'; end if;
end $$;
reset role;
do $$
begin
  if has_table_privilege('anon','public.academy_guardian_approvals','SELECT') or
     has_table_privilege('authenticated','public.academy_guardian_approvals','SELECT') or
     has_function_privilege('anon','public.academy_issue_learner_code(text,text,text,boolean)','EXECUTE')
  then raise exception 'Public approval access unexpectedly granted'; end if;
end $$;
rollback;
select 'PASS: synthetic hook and permissions checks; fixtures rolled back' as result;
