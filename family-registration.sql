-- IITian Ajay Maths Academy: staged family registration upgrade.
-- Run only as project owner after registration-setup.sql and admin-setup.sql.
-- This migration preserves users, student progress, admin access, and registration_mode.
begin;

alter table public.academy_auth_settings
  add column if not exists turnstile_site_key text;
alter table public.academy_auth_settings
  drop constraint if exists academy_auth_settings_registration_mode_check;
alter table public.academy_auth_settings
  add constraint academy_auth_settings_registration_mode_check
  check (registration_mode in ('closed','test','adult','family_test','family'));
alter table public.academy_auth_settings
  drop constraint if exists academy_family_captcha_required;
alter table public.academy_auth_settings
  add constraint academy_family_captcha_required
  check (registration_mode <> 'family' or
    (turnstile_site_key is not null and length(trim(turnstile_site_key)) between 10 and 200));

-- Private consent records: account email only after verified consent; no document copies
-- or other child identifiers. Review references link to protected consent records.
create table if not exists public.academy_guardian_approvals (
  account_email text primary key check (account_email = lower(trim(account_email))),
  proof_hash text check (proof_hash is null or proof_hash ~ '^[a-f0-9]{64}$'),
  review_method text not null check (review_method in ('live_verified_review','existing_verified_record')),
  consent_version text not null,
  review_reference text,
  reviewed_by uuid not null,
  reviewed_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  account_id uuid,
  revoked_at timestamptz
);
-- Upgrade an earlier family migration safely; existing approvals remain valid.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema='public'
             and table_name='academy_guardian_approvals' and column_name='guardian_email') then
    alter table public.academy_guardian_approvals rename column guardian_email to account_email;
  end if;
end $$;
alter table public.academy_guardian_approvals add column if not exists review_reference text;
alter table public.academy_guardian_approvals drop constraint if exists academy_guardian_approvals_consent_version_check;
alter table public.academy_guardian_approvals drop constraint if exists academy_guardian_approvals_review_reference_check;
alter table public.academy_guardian_approvals add constraint academy_guardian_approvals_consent_version_check
  check (consent_version in ('2026-12-25-v2','2026-12-26-v3','2026-12-26-v4'));
alter table public.academy_guardian_approvals add constraint academy_guardian_approvals_review_reference_check
  check (consent_version = '2026-12-25-v2' or
       (review_reference is not null and review_reference ~ '^[A-Za-z0-9_-]{8,120}$'));
-- Remove the obsolete code-issuance RPC, if the earlier migration ran.
drop function if exists public.academy_issue_guardian_code(text,text,boolean);
drop function if exists public.academy_issue_learner_code(text,text,text,boolean);
alter table public.academy_guardian_approvals enable row level security;
revoke all on public.academy_guardian_approvals from public, anon, authenticated, supabase_auth_admin;
grant select, update on public.academy_guardian_approvals to supabase_auth_admin;
drop policy if exists "Auth hook can read guardian approvals" on public.academy_guardian_approvals;
create policy "Auth hook can read guardian approvals" on public.academy_guardian_approvals
  for select to supabase_auth_admin using (true);
drop policy if exists "Auth hook consumes guardian approvals" on public.academy_guardian_approvals;
create policy "Auth hook consumes guardian approvals" on public.academy_guardian_approvals
  for update to supabase_auth_admin using (true) with check (true);

-- This RPC is callable only by a signed-in academy admin after verified consent.
-- It approves one email for seven days. The student receives no approval code.
create or replace function public.academy_approve_learner_email(
  p_email text, p_review_method text, p_review_reference text, p_consent_confirmed boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  address text := lower(trim(coalesce(p_email,'')));
  reviewer uuid := auth.uid();
begin
  if reviewer is null or not exists (
      select 1 from public.academy_admins where user_id = reviewer
  ) then
    raise exception 'Academy admin access required' using errcode = '42501';
  end if;
  if p_consent_confirmed is distinct from true or
     p_review_method is null or p_review_method not in ('live_verified_review','existing_verified_record') then
    raise exception 'Complete the verified guardian review and informed consent first';
  end if;
  if coalesce(trim(p_review_reference),'') !~ '^[A-Za-z0-9_-]{8,120}$' then
    raise exception 'Enter the private consent record reference (not an identity number)';
  end if;
  if length(address) > 254 or address !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Enter the approved account email';
  end if;
  if exists(select 1 from auth.users where lower(email) = address) then
    raise exception 'This email already has an account; contact the academy owner for assistance';
  end if;
  insert into public.academy_guardian_approvals
    (account_email, proof_hash, review_method, consent_version, review_reference, reviewed_by, reviewed_at, expires_at)
  values (address, null, p_review_method,
          '2026-12-26-v4', trim(p_review_reference), reviewer, now(), now() + interval '7 days')
  on conflict (account_email) do update set
    proof_hash = excluded.proof_hash, review_method = excluded.review_method,
    consent_version = excluded.consent_version, review_reference = excluded.review_reference, reviewed_by = excluded.reviewed_by,
    reviewed_at = excluded.reviewed_at, expires_at = excluded.expires_at,
    revoked_at = null
  where academy_guardian_approvals.used_at is null;
  if not found then
    raise exception 'This approval has already been used';
  end if;
  return true;
end $$;
revoke all on function public.academy_approve_learner_email(text,text,text,boolean) from public, anon, authenticated;
grant execute on function public.academy_approve_learner_email(text,text,text,boolean) to authenticated;

create or replace function public.academy_revoke_guardian_code(p_email text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (
      select 1 from public.academy_admins where user_id = auth.uid()
  ) then
    raise exception 'Academy admin access required' using errcode = '42501';
  end if;
  update public.academy_guardian_approvals
    set revoked_at = now(), proof_hash = null
    where account_email = lower(trim(coalesce(p_email,''))) and used_at is null;
  return found;
end $$;
revoke all on function public.academy_revoke_guardian_code(text) from public, anon, authenticated;
grant execute on function public.academy_revoke_guardian_code(text) to authenticated;

-- Keep the same hook name so the existing enabled Supabase hook continues to work.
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
commit;

-- Registration mode is intentionally NOT changed here.
-- Owner must test family_test + guardian approval with consenting adults,
-- configure CAPTCHA in Supabase, and complete the release checklist before family.
