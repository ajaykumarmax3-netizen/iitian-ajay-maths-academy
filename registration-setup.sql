-- Public registration controls. Run as Supabase project owner.
-- The defaults keep new accounts closed and Google sign-in unavailable.
-- After running this, enable the Before User Created Auth Hook named
-- public.hook_academy_before_user_created in Authentication > Auth Hooks.
begin;
create table if not exists public.academy_auth_settings (
  id smallint primary key check (id = 1),
  registration_mode text not null default 'closed'
    check (registration_mode in ('closed','test','adult')),
  google_login_ready boolean not null default false
);
insert into public.academy_auth_settings (id) values (1) on conflict do nothing;
alter table public.academy_auth_settings enable row level security;
revoke all on public.academy_auth_settings from public, anon, authenticated;
grant select on public.academy_auth_settings to anon, authenticated, supabase_auth_admin;
drop policy if exists "Read academy auth availability" on public.academy_auth_settings;
create policy "Read academy auth availability" on public.academy_auth_settings
  for select to anon, authenticated, supabase_auth_admin using (id = 1);

create table if not exists public.academy_registration_test_emails (
  email text primary key check (email = lower(trim(email)))
);
alter table public.academy_registration_test_emails enable row level security;
revoke all on public.academy_registration_test_emails from public, anon, authenticated;
grant select on public.academy_registration_test_emails to supabase_auth_admin;
drop policy if exists "Auth hook reads adult tester allowlist" on public.academy_registration_test_emails;
create policy "Auth hook reads adult tester allowlist" on public.academy_registration_test_emails
  for select to supabase_auth_admin using (true);

create or replace function public.hook_academy_before_user_created(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  mode text;
  provider text := event->'user'->'app_metadata'->>'provider';
  email_address text := lower(trim(coalesce(event->'user'->>'email','')));
  metadata jsonb := coalesce(event->'user'->'user_metadata','{}'::jsonb);
begin
  select registration_mode into mode from public.academy_auth_settings where id = 1;
  if mode is null or mode = 'closed' then
    return jsonb_build_object('error', jsonb_build_object('http_code',403,'message','Academy registration is currently closed.'));
  end if;
  -- Existing verified email users can use Google identity linking, but a new
  -- Google account cannot bypass the adult email registration process.
  if provider is distinct from 'email' then
    return jsonb_build_object('error', jsonb_build_object('http_code',403,'message','Register and verify your academy email before using Google sign-in.'));
  end if;
  if metadata->'adult_attested' is distinct from 'true'::jsonb
     or metadata->>'privacy_notice_version' is distinct from '2026-12-25-v1' then
    return jsonb_build_object('error', jsonb_build_object('http_code',403,'message','Adult registration and privacy acknowledgement are required.'));
  end if;
  if email_address = '' or (mode = 'test' and not exists (
      select 1 from public.academy_registration_test_emails where email = email_address
    )) then
    return jsonb_build_object('error', jsonb_build_object('http_code',403,'message','Registration is limited to approved adult testers.'));
  end if;
  return '{}'::jsonb;
end;
$$;
revoke all on function public.hook_academy_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.hook_academy_before_user_created(jsonb) to supabase_auth_admin;
grant usage on schema public to supabase_auth_admin;
commit;
