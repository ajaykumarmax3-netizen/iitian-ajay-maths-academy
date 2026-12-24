# Student portal setup

This branch contains the academy student portal, linked to the authorised Supabase project via the public publishable key.

## Before launch
1. Run student-setup.sql in the academy Supabase SQL Editor. It creates three student tables and per-user Row Level Security policies. Do not disable RLS or expose service-role/secret keys.
2. In Authentication > URL Configuration, set Site URL to https://ajaykumarmax3-netizen.github.io/iitian-ajay-maths-academy/ . Add these exact redirect URLs:
   - https://ajaykumarmax3-netizen.github.io/iitian-ajay-maths-academy/login.html?confirmed=1
   - https://ajaykumarmax3-netizen.github.io/iitian-ajay-maths-academy/login.html?mode=reset
3. Keep email confirmation enabled. Test registration and verification using an authorised project-team email. The default Supabase SMTP service sends only to project team addresses; custom SMTP must be configured and tested before allowing public student signup.
4. Check the organisation's privacy requirements and put in place a suitable parental consent process before registering under-18 learners. The included privacy notice is an initial draft for founder review; it is not a substitute for a compliance review.
5. Test two independent accounts: ensure a student cannot read or mutate another student's profile, progress or quiz attempts. Test signup, login, password reset, lesson completion, quiz result saving, profile updates, and logout.

## Implementation
- Login: login.html and student-auth.js
- Dashboard: dashboard.html and student-dashboard.js
- Client connection: student-client.js using the browser-safe publishable key
- Lesson and quiz progress: student-progress.js
- Database migration: student-setup.sql
- Practice scores are browser-submitted personal study results, not authoritative grading.
- No service-role credentials or passwords belong in the repository.

## Pilot deployment
Student sign-in only. Public signup controls are hidden and signup mode is disabled until email delivery, access tests and founder privacy review are complete. Prepare a confirmed test account in Authentication > Users. The full signup implementation remains on student-portal-setup.
