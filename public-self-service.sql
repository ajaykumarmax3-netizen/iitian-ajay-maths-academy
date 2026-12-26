-- Optional self-service signup release. Install after unified-registration.sql.
-- Existing users and registration mode are preserved; activation is separate.
-- Privacy acknowledgement is not verified guardian consent. Owner must review applicable requirements before activating.
-- New self-service signups pause on 1 May 2027 for privacy review; this is not a compliance certification.
begin;
alter table public.academy_auth_settings drop constraint if exists academy_auth_settings_registration_mode_check;
alter table public.academy_auth_settings add constraint academy_auth_settings_registration_mode_check
  check (registration_mode in ('closed','test','adult','family_test','family','public'));
alter table public.academy_auth_settings drop constraint if exists academy_public_captcha_required;
alter table public.academy_auth_settings add constraint academy_public_captcha_required
  check (registration_mode <> 'public' or (turnstile_site_key is not null and length(trim(turnstile_site_key)) between 10 and 200));
create or replace function public.hook_academy_before_user_created(event jsonb)
returns jsonb language plpgsql set search_path = '' as $$
declare
  mode text;
  provider text := event->'user'->'app_metadata'->>'provider';
  address text := lower(trim(coalesce(event->'user'->>'email','')));
  metadata jsonb := coalesce(event->'user'->'user_metadata','{}'::jsonb);
  path text := metadata->>'registration_path';
  denied jsonb := jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Registration not eligible. Contact the academy.'));
begin
  select registration_mode into mode from public.academy_auth_settings where id = 1;
  if mode is null or mode = 'closed' or address = '' then return denied; end if;
  if provider is distinct from 'email' then
    return jsonb_build_object('error',jsonb_build_object('http_code',403,'message','Register and verify your academy email before using Google sign-in.'));
  end if;

  -- Public self-service is opt-in, separate from the approved-email modes.
  -- The client does not assert an age or fabricate verified guardian consent.
  -- Expiration pauses new public signups only; owner must review existing data as well.
  if mode = 'public' then
    if now() >= timestamptz '2027-05-01 00:00:00+05:30' or
       not exists (select 1 from public.academy_auth_settings where id=1 and length(trim(turnstile_site_key)) between 10 and 200)
       or path is distinct from 'public_email'
       or metadata->>'privacy_notice_version' is distinct from '2026-12-26-v6'
       or metadata->'privacy_ack' is distinct from 'true'::jsonb
       or length(trim(coalesce(metadata->>'display_name',''))) not between 1 and 60
       or coalesce(metadata->>'course','') not in ('class11','class12','jee')
       or coalesce(event->'user'->>'id','') = ''
    then return denied; end if;
    -- Respect existing approval history and withdrawals, even in self-service mode.
    update public.academy_guardian_approvals
       set used_at = now(), account_id = (event->'user'->>'id')::uuid, proof_hash = null
       where account_email = address and revoked_at is null and used_at is null and expires_at > now()
         and consent_version = '2026-12-26-v4' and review_reference is not null;
    if found then return '{}'::jsonb; end if;
    if exists(select 1 from public.academy_guardian_approvals where account_email=address)
    then return denied; end if;
    return '{}'::jsonb;
  end if;

  -- Common signup form: the browser does not ask for age or assert adulthood.
  -- Eligibility is established off-form by the existing adult tester list or
  -- a recorded, verified guardian consent approval; do not infer age from email.
  if path = 'email' then
    if mode not in ('test','adult','family_test','family') or
       metadata->>'privacy_notice_version' is distinct from '2026-12-26-v5' or
       metadata->'privacy_ack' is distinct from 'true'::jsonb or
       length(trim(coalesce(metadata->>'display_name',''))) not between 1 and 60 or
       coalesce(metadata->>'course','') not in ('class11','class12','jee') or
       coalesce(event->'user'->>'id','') = ''
    then return denied; end if;
    if mode in ('family_test','family') then
      -- An existing guardian approval takes priority over any adult tester record.
      update public.academy_guardian_approvals
         set used_at = now(), account_id = (event->'user'->>'id')::uuid, proof_hash = null
         where account_email = address and revoked_at is null and used_at is null and expires_at > now()
           and consent_version = '2026-12-26-v4' and review_reference is not null;
      if found then return '{}'::jsonb; end if;
      if exists(select 1 from public.academy_guardian_approvals where account_email=address)
      then return denied; end if;
    end if;
    if exists(select 1 from public.academy_registration_test_emails where email=address)
    then return '{}'::jsonb; end if;
    return denied;
  end if;

  if mode in ('test','adult') then
    -- Backwards compatible with current adult-only pilot and existing cached clients.
    if metadata->'adult_attested' is distinct from 'true'::jsonb or
       metadata->>'privacy_notice_version' is distinct from '2026-12-25-v1' or
       (mode = 'test' and not exists(select 1 from public.academy_registration_test_emails where email = address))
    then return denied; end if;
    return '{}'::jsonb;
  end if;

  if mode not in ('family_test','family') then return denied; end if;

  if path = 'adult' then
    if metadata->>'privacy_notice_version' is distinct from '2026-12-25-v2' or
       metadata->'adult_attested' is distinct from 'true'::jsonb or
       (mode = 'family_test' and not exists(select 1 from public.academy_registration_test_emails where email = address))
    then return denied; end if;
    return '{}'::jsonb;
  elsif path = 'learner' and metadata->>'privacy_notice_version' = '2026-12-26-v4' then
    -- Code-free account creation on an already verified, approved email.
    if metadata->'guardian_approval_ack' is distinct from 'true'::jsonb or
       metadata->>'display_name' is distinct from 'Learner' or
       coalesce(metadata->>'course','') not in ('class11','class12','jee') or
       coalesce(event->'user'->>'id','') = ''
    then return denied; end if;
    update public.academy_guardian_approvals
       set used_at = now(), account_id = (event->'user'->>'id')::uuid, proof_hash = null
       where account_email = address and revoked_at is null and used_at is null and expires_at > now()
         and consent_version = '2026-12-26-v4' and review_reference is not null;
    if not found then return denied; end if;
    return '{}'::jsonb;
  elsif path in ('learner','guardian') then
    -- New learner accounts may use their own or a guardian-controlled email.
    -- Legacy guardian approvals remain valid; no new legacy approvals are issued.
    if (path = 'learner' and (
          metadata->>'privacy_notice_version' is distinct from '2026-12-26-v3' or
          metadata->'guardian_approval_ack' is distinct from 'true'::jsonb)) or
       (path = 'guardian' and (
          metadata->>'privacy_notice_version' is distinct from '2026-12-25-v2' or
          metadata->'guardian_attested' is distinct from 'true'::jsonb)) or
       metadata->>'display_name' is distinct from 'Learner' or
       coalesce(metadata->>'course','') not in ('class11','class12','jee') or
       coalesce(event->'user'->>'id','') = '' or
       coalesce(metadata->>'guardian_proof','') !~ '^[a-f0-9]{64}$'
    then return denied; end if;
    -- Atomic one-time consumption; a concurrent attempt cannot reuse an approval.
    update public.academy_guardian_approvals
       set used_at = now(), account_id = (event->'user'->>'id')::uuid, proof_hash = null
       where account_email = address and proof_hash = metadata->>'guardian_proof'
         and revoked_at is null and used_at is null and expires_at > now()
         and consent_version = case when path = 'learner' then '2026-12-26-v3' else '2026-12-25-v2' end;
    if not found then return denied; end if;
    return '{}'::jsonb;
  end if;
  return denied;
end $$;
revoke all on function public.hook_academy_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.hook_academy_before_user_created(jsonb) to supabase_auth_admin;
grant usage on schema public to supabase_auth_admin;
-- Test new hook logic without creating accounts or changing live mode.
savepoint public_signup_test;
update public.academy_auth_settings set registration_mode='public' where id=1;
do $academy_test$
declare ev jsonb; result jsonb;
begin
  ev := jsonb_build_object('user',jsonb_build_object('id',gen_random_uuid(),
    'email',gen_random_uuid()::text||'@example.invalid','app_metadata',jsonb_build_object('provider','email'),
    'user_metadata',jsonb_build_object('registration_path','public_email','privacy_notice_version','2026-12-26-v6','privacy_ack',true,'display_name','Example learner','course','class11')));
  result := public.hook_academy_before_user_created(ev);
  if now() < timestamptz '2027-05-01 00:00:00+05:30' and result <> '{}'::jsonb then raise exception 'Valid self-service registration failed'; end if;
  if now() >= timestamptz '2027-05-01 00:00:00+05:30' and not (result ? 'error') then raise exception 'Expired launch accepted'; end if;
  if not (public.hook_academy_before_user_created(jsonb_set(ev,'{user,user_metadata,privacy_ack}','false'::jsonb)) ? 'error') then raise exception 'Missing privacy acknowledgement accepted'; end if;
  if not (public.hook_academy_before_user_created(jsonb_set(ev,'{user,app_metadata,provider}','"google"'::jsonb)) ? 'error') then raise exception 'New Google signup accepted'; end if;
  if not (public.hook_academy_before_user_created(jsonb_set(ev,'{user,user_metadata,course}','"invalid"'::jsonb)) ? 'error') then raise exception 'Invalid course accepted'; end if;
end $academy_test$;
rollback to savepoint public_signup_test;
commit;
select 'PASS: public signup logic test; existing registration mode unchanged' as result;
