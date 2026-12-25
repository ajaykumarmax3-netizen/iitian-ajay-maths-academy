# Family registration release (zero-cost staged setup)

This upgrade keeps every existing user, admin membership, student progress and email setting intact. It does NOT enable public registration or change your current test mode automatically.

## 1. Upgrade Supabase
Copy all of the latest `family-registration.sql` (26 December 2026 revision; safe to run if the earlier family migration already ran) into a **new** Supabase SQL Editor query and Run. Keep the existing Before User Created hook `public.hook_academy_before_user_created` enabled. The migration updates the function in place. Confirm email stays ON. Do not disable the hook or turn off email confirmation.

Confirm migration:
```sql
select registration_mode, google_login_ready, turnstile_site_key
from public.academy_auth_settings where id = 1;
```

If family-registration.sql was already applied before the age-free form update, run the separate `unified-registration.sql` once.

## 2. Pilot (not public)
First run the separate `family-registration-test.sql` synthetic smoke test. All fixtures are rolled back; no emails or real accounts are created. Stop on a failed check.

```sql
update public.academy_auth_settings set registration_mode = 'family_test' where id = 1;
```
Existing approved adult test emails still work. Do not use a real child's data to test. Obtain the consent of an adult tester with a fresh email; use a simulated family case, or review a real guardian only when ready to operate the consent procedure. For the simulated case, exercise the flow in an isolated test project, not by falsely marking consent on the production database.

The owner can open Admin Dashboard → Manage guardian approvals. With an actual verified parent/guardian, review their adult identity, age, relationship/authority and informed consent using reliable existing verified records or a private appropriate review. Do not collect a child's data before consent or request identity document copies by email; do not merely rely on a claim, a checkbox, or email verification alone. If reliable verification is not possible, keep public resources available and do not approve the email. The appropriate verification evidence, retention and applicable Indian privacy obligations need owner review; this is a manual gate, not a certified identity/age verification service.

After the guardian's identity, age, authority and consent have actually been verified, obtain the email approved by the guardian for the learning account: the learner’s own email or a guardian-managed email. No separate parent email is mandatory. Maintain a protected consent record and use a non-identifying reference (e.g. consent-001) in the admin form; do not store ID numbers, document copies or details in that reference. Enter the approved account email, record the actual review method and reference, and confirm review. Click Approve account email. The learner or guardian opens Student login → Create account, enters exactly the approved email, chooses the course, a non-identifying nickname and a password, and acknowledges the privacy notice. No approval code is needed. Confirm the account email. One dashboard per email; choose a non-identifying nickname, such as Learner. No DOB, real name or phone is required. The common form accepts pre-approved adult tester emails without age acknowledgement. New approvals for learners still require verified consent before account creation. There is no age/guardian checkbox, and the backend does not assume adulthood. Any unused legacy code-based approval should be reissued through the current admin form after confirming the applicable consent and reference.

Email approval records are private, expire in seven days, and can be used for one signup. Admin can revoke unused approvals; the owner must handle activated-account consent withdrawal, correction and deletion requests (including student records, using Supabase's account management tools). Periodically review and remove expired/unused approval records when no longer needed. Do not export approval records publicly. The existing adult self-declaration is not independent age verification.

## 3. Free bot protection (required before public launch)
Create a **Free** Cloudflare Turnstile widget (Managed mode) using hostname `ajaykumarmax3-netizen.github.io` without path or protocol.
1. Copy the **public Site Key** to the database:
```sql
update public.academy_auth_settings
set turnstile_site_key = 'PASTE_PUBLIC_SITE_KEY_HERE'
where id = 1;
```
2. In Supabase Authentication → Attack Protection (or Bot and Abuse Protection), enable CAPTCHA, choose Turnstile, paste the **secret key privately**, and save. Never place that key in SQL, GitHub, chat or the browser frontend.
3. Test existing sign-in, registration, confirmation, resend and password reset. Use the correctly configured widget. In the browser the public site key is read from Supabase; the secret remains server-side. The database prevents family mode without a nonempty site key but cannot confirm the provider is configured, so test that Supabase rejects signups without a valid CAPTCHA.
4. Review Supabase Auth rate limits and keep within Brevo Free's 300 daily email sends. Disable email click tracking for auth links if enabled. Do not pay for upgrades, and do not increase limits blindly.

## 4. Public registration
Only after the updated site is deployed, the staged migration is live, the owner has reviewed the privacy notice, manual guardian verification process and deletion/withdrawal process, and live tests pass, run:
```sql
update public.academy_auth_settings set registration_mode = 'family' where id = 1;
```
The common form accepts only previously approved adult tester emails and verified learner approvals, even in family mode. Unrestricted public age-free signup is not enabled by this migration. Review a scalable eligibility/consent process before public expansion. New Google-only registrations remain blocked; Google OAuth publishing is separate. Existing accounts continue unchanged. Free study materials remain open for all ages without registration.

Rollback immediately if needed:
```sql
update public.academy_auth_settings set registration_mode = 'test' where id = 1;
```
This closes the public/guardian signup route but does not delete existing accounts. If CAPTCHA configuration breaks existing login, disable the provider's CAPTCHA in Supabase **before** clearing the public site key; keep public registration closed until fixed.

This is a staged software implementation, not legal certification. No claim of automatic guardian identity verification or unrestricted minor self-registration is made.
