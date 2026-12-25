# Academy registration and Google sign-in (pilot)

Existing confirmed email/password accounts retain access, student data and admin permissions. New registration defaults to closed. Google is disabled in the UI until the owner turns it on after configuration.

## 1. Database and authentication guard

1. In Supabase Authentication > Sign In / Providers, keep Confirm email enabled. Turn off Allow new users to sign up temporarily; the existing owner account still works.
2. Run `registration-setup.sql` in the SQL Editor.
3. Go to Authentication > Auth Hooks, select **Before User Created**, choose Postgres function `public.hook_academy_before_user_created` and enable it. If an older hook exists, do not replace it until reviewed.
4. Keep registration closed until test mode and email delivery are ready. The SQL settings table is only readable by client roles, and only a project owner can change it. The hook applies to new user creation; it does not modify existing accounts.

## 2. Google OAuth pilot

Use your Google Cloud project with the academy's official account. In Google Auth Platform, configure Branding and Audience (External / Testing); add the academy owner's Google account as a test user. Create a Web application OAuth client.

- Authorized JavaScript origin: `https://ajaykumarmax3-netizen.github.io`
- Authorized redirect URI (verify in the Supabase Google provider screen): `https://fjfxfuduzgexfjfivfvx.supabase.co/auth/v1/callback`
- Supabase Authentication > URL Configuration > Redirect URLs: add `https://ajaykumarmax3-netizen.github.io/iitian-ajay-maths-academy/login.html?oauth=google`
- Supabase Authentication > Sign In / Providers > Google: enter the Client ID and Client Secret directly in the provider configuration and enable Google. Never paste the secret into GitHub or chat.
- Use basic OpenID/email/profile scopes only, no Drive or Gmail scopes.
- Keep any public Google publishing or domain verification review separate from the pilot.

After the above steps, run:
```sql
update public.academy_auth_settings
set google_login_ready = true where id = 1;
```

Sign out, then sign in with Google using the same confirmed email as an existing academy account. Verify progress and admin access against the same account. Google new-account creation is intentionally blocked by the hook, so the first release uses verified email registration followed by Google sign-in on that account.

## 3. Email registration pilot

Configure custom SMTP (Supabase's default service is restricted to project team addresses). Keep confirmation on, and configure a strong minimum password length. Set up rate limits and anti-abuse protection before any public launch. Add only consenting adult testers to the private allowlist:
```sql
-- Replace with a known adult tester's own email, not a child's email.
insert into public.academy_registration_test_emails(email)
values ('approved-adult@example.com') on conflict do nothing;
update public.academy_auth_settings set registration_mode = 'test' where id = 1;
```

After the hook is active, enable Allow new users to sign up. Verify sign-up with test email, email confirmation, login, profile/quiz persistence, password reset, rejected non-allowlisted signup, rejected missing adult acknowledgement, rejected new Google signup, and existing account Google sign-in.

## 4. Public registration readiness

Do not set registration_mode to adult until the owner has reviewed the privacy notice, age eligibility and abuse controls, tested email delivery and the auth hook, and explicitly approved the adult-only release. This implementation captures a self-declaration, not verified age or parental consent. Under-18 account registration stays out of scope until an appropriate verified guardian consent process and data protection review are in place. Public learning resources remain available without an account.

Rollback: set registration_mode to closed and google_login_ready to false, disable new signups / Google provider if required. Existing email accounts remain usable.

## Family registration upgrade
See [FAMILY-REGISTRATION-SETUP.md](FAMILY-REGISTRATION-SETUP.md) for the staged manual verified guardian route. Use the new `family-registration.sql` migration; do not rerun the initial registration setup over the new hook. Public family registration remains gated until the owner completes the pilot and CAPTCHA configuration.
