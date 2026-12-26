-- Academy security configuration audit. READ ONLY: no write, role switching,
-- role elevation, row exports, auth secrets, or changes to student data.
-- PASS means the inspected configuration matches the intended setup.
-- REVIEW means inspect a difference before calling the site secure.
WITH
table_specs(name, anon_read, auth_read, auth_insert, auth_update, auth_delete) AS (
 VALUES
 ('student_profiles',false,true,true,true,false),
 ('student_lessons',false,true,true,true,true),
 ('student_quiz_attempts',false,true,true,false,false),
 ('student_question_bookmarks',false,true,true,false,true),
 ('student_question_review',false,true,true,false,true),
 ('student_study_plans',false,true,true,true,true),
 ('academy_admins',false,true,false,false,false),
 ('academy_materials',true,true,true,true,true),
 ('academy_questions',true,true,true,true,true),
 ('academy_announcements',true,true,true,true,true),
 ('academy_auth_settings',true,true,false,false,false),
 ('academy_guardian_approvals',false,false,false,false,false),
 ('academy_registration_test_emails',false,false,false,false,false)
),
policy_specs(tablename,policyname,cmd,roles,qual_kind,check_kind) AS (
 VALUES
    ('student_profiles','Academy profiles read own','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('student_profiles','Academy profiles insert own','INSERT',ARRAY['authenticated']::text[],'none','owner'),
    ('student_profiles','Academy profiles update own','UPDATE',ARRAY['authenticated']::text[],'owner','owner'),
    ('student_lessons','Academy lessons read own','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('student_lessons','Academy lessons insert own','INSERT',ARRAY['authenticated']::text[],'none','owner'),
    ('student_lessons','Academy lessons update own','UPDATE',ARRAY['authenticated']::text[],'owner','owner'),
    ('student_lessons','Academy lessons delete own','DELETE',ARRAY['authenticated']::text[],'owner','none'),
    ('student_quiz_attempts','Academy attempts read own','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('student_quiz_attempts','Academy attempts insert own','INSERT',ARRAY['authenticated']::text[],'none','owner'),
    ('student_question_bookmarks','Read own bookmarks','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('student_question_bookmarks','Create own bookmarks','INSERT',ARRAY['authenticated']::text[],'none','owner_and_published'),
    ('student_question_bookmarks','Delete own bookmarks','DELETE',ARRAY['authenticated']::text[],'owner','none'),
    ('student_question_review','Read own review questions','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('student_question_review','Create own review questions','INSERT',ARRAY['authenticated']::text[],'none','owner_and_published'),
    ('student_question_review','Delete own review questions','DELETE',ARRAY['authenticated']::text[],'owner','none'),
    ('student_study_plans','Own study plans select','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('student_study_plans','Own study plans insert','INSERT',ARRAY['authenticated']::text[],'none','owner'),
    ('student_study_plans','Own study plans update','UPDATE',ARRAY['authenticated']::text[],'owner','owner'),
    ('student_study_plans','Own study plans delete','DELETE',ARRAY['authenticated']::text[],'owner','none'),
    ('academy_admins','Admin can read own membership','SELECT',ARRAY['authenticated']::text[],'owner','none'),
    ('academy_materials','Public can read published materials','SELECT',ARRAY['anon','authenticated']::text[],'published','none'),
    ('academy_materials','Academy admins manage materials','ALL',ARRAY['authenticated']::text[],'admin','admin'),
    ('academy_questions','Public reads published questions','SELECT',ARRAY['anon','authenticated']::text[],'published','none'),
    ('academy_questions','Academy admins manage questions','ALL',ARRAY['authenticated']::text[],'admin','admin'),
    ('academy_announcements','Public reads published announcements','SELECT',ARRAY['anon','authenticated']::text[],'published','none'),
    ('academy_announcements','Academy admins manage announcements','ALL',ARRAY['authenticated']::text[],'admin','admin'),
    ('academy_auth_settings','Read academy auth availability','SELECT',ARRAY['anon','authenticated','supabase_auth_admin']::text[],'setting','none'),
    ('academy_registration_test_emails','Auth hook reads adult tester allowlist','SELECT',ARRAY['supabase_auth_admin']::text[],'true','none'),
    ('academy_guardian_approvals','Auth hook can read guardian approvals','SELECT',ARRAY['supabase_auth_admin']::text[],'true','none'),
    ('academy_guardian_approvals','Auth hook consumes guardian approvals','UPDATE',ARRAY['supabase_auth_admin']::text[],'true','true')
),
relation_info AS (
 SELECT t.*, c.oid AS relid, c.relrowsecurity
 FROM table_specs t
 LEFT JOIN pg_namespace n ON n.nspname='public'
 LEFT JOIN pg_class c ON c.relnamespace=n.oid AND c.relname=t.name AND c.relkind IN ('r','p')
),
acl_check AS (
 SELECT name,
   relid IS NOT NULL AND relrowsecurity IS TRUE AS rls_ok,
   CASE WHEN relid IS NULL THEN false ELSE
     has_table_privilege('anon',relid,'SELECT')=anon_read
     AND has_any_column_privilege('anon',relid,'SELECT')=anon_read
     AND NOT has_any_column_privilege('anon',relid,'INSERT,UPDATE,REFERENCES')
     AND NOT has_table_privilege('anon',relid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
     AND has_table_privilege('authenticated',relid,'SELECT')=auth_read
     AND has_any_column_privilege('authenticated',relid,'SELECT')=auth_read
     AND has_table_privilege('authenticated',relid,'INSERT')=auth_insert
     AND has_any_column_privilege('authenticated',relid,'INSERT')=auth_insert
     AND has_table_privilege('authenticated',relid,'UPDATE')=auth_update
     AND has_any_column_privilege('authenticated',relid,'UPDATE')=auth_update
     AND has_table_privilege('authenticated',relid,'DELETE')=auth_delete
     AND NOT has_table_privilege('authenticated',relid,'TRUNCATE,REFERENCES,TRIGGER')
     AND NOT has_any_column_privilege('authenticated',relid,'REFERENCES')
   END AS grants_ok
 FROM relation_info
),
actual AS (
 SELECT tablename::text,policyname::text,cmd,roles::text[] AS roles,permissive,
   replace(replace(regexp_replace(lower(coalesce(qual,'')), '[[:space:]()]','','g'),'selectauth.uidasuid','auth.uid'),'public.','') AS q,
   replace(replace(regexp_replace(lower(coalesce(with_check,'')), '[[:space:]()]','','g'),'selectauth.uidasuid','auth.uid'),'public.','') AS w
 FROM pg_policies WHERE schemaname='public'
),
-- Normalize the intended deparsed predicates. A formatting/version difference
-- is REVIEW, never an automatic repair or a security certification.
predicates(kind,expression) AS (
 VALUES
 ('none',''),
 ('owner','auth.uid=user_id'),('owner','user_id=auth.uid'),
 ('owner','selectauth.uid=user_id'),('owner','user_id=selectauth.uid'),
 ('published','published'),
 ('admin','existsselect1fromacademy_adminsawherea.user_id=auth.uid'),
 ('admin','existsselect1fromacademy_adminsawherea.user_id=selectauth.uid'),
 ('setting','id=1'),
 ('true','true'),
 ('owner_and_published','auth.uid=user_idandexistsselect1fromacademy_questionsqwhereq.id=student_question_bookmarks.question_idandq.published'),
 ('owner_and_published','auth.uid=user_idandexistsselect1fromacademy_questionsqwhereq.id=student_question_review.question_idandq.published'),
 ('owner_and_published','selectauth.uid=user_idandexistsselect1fromacademy_questionsqwhereq.id=student_question_bookmarks.question_idandq.published'),
 ('owner_and_published','selectauth.uid=user_idandexistsselect1fromacademy_questionsqwhereq.id=student_question_review.question_idandq.published')
),
policy_mismatches AS (
 SELECT e.tablename, e.policyname
 FROM policy_specs e
 LEFT JOIN actual a ON a.tablename=e.tablename AND a.policyname=e.policyname
 WHERE a.policyname IS NULL OR a.cmd<>e.cmd OR a.permissive<>'PERMISSIVE'
   OR NOT (a.roles @> e.roles AND a.roles <@ e.roles)
   OR NOT EXISTS(SELECT 1 FROM predicates p WHERE p.kind=e.qual_kind AND p.expression=a.q)
   OR NOT EXISTS(SELECT 1 FROM predicates p WHERE p.kind=e.check_kind AND p.expression=a.w)
 UNION ALL
 SELECT a.tablename, a.policyname
 FROM actual a JOIN table_specs t ON t.name=a.tablename
 WHERE NOT EXISTS(SELECT 1 FROM policy_specs e WHERE e.tablename=a.tablename AND e.policyname=a.policyname)
),
function_specs(signature, authenticated_can_execute, auth_hook, require_definer) AS (
 VALUES
 ('public.academy_admin_analytics()',true,false,true),
 ('public.academy_approve_learner_email(text,text,text,boolean)',true,false,true),
 ('public.academy_revoke_guardian_code(text)',true,false,true),
 ('public.hook_academy_before_user_created(jsonb)',false,true,false)
),
function_checks AS (
 SELECT f.*, p.oid AS func_oid, p.prosecdef, p.proconfig,
   CASE WHEN p.oid IS NULL THEN false ELSE
     NOT has_function_privilege('anon',p.oid,'EXECUTE')
     AND has_function_privilege('authenticated',p.oid,'EXECUTE')=f.authenticated_can_execute
     AND (NOT f.auth_hook OR has_function_privilege('supabase_auth_admin',p.oid,'EXECUTE'))
     AND p.prosecdef=f.require_definer
     AND EXISTS(SELECT 1 FROM unnest(p.proconfig) config
       WHERE replace(config,' ','') IN ('search_path=""','search_path='))
     AND (NOT f.require_definer OR
       (pg_get_functiondef(p.oid) ILIKE '%academy_admins%'
        AND pg_get_functiondef(p.oid) ILIKE '%auth.uid()%'
        AND pg_get_functiondef(p.oid) ILIKE '%42501%'))
   END AS ok
 FROM function_specs f
 LEFT JOIN pg_proc p ON p.oid=to_regprocedure(f.signature)
),
storage_checks AS (
 SELECT
 EXISTS(SELECT 1 FROM storage.buckets WHERE id='academy-pdfs' AND public IS FALSE
      AND file_size_limit=20971520 AND allowed_mime_types=ARRAY['application/pdf']::text[]) AS bucket_ok,
 EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='storage' AND c.relname='objects' AND c.relrowsecurity) AS rls_ok,
 (SELECT count(*) FROM pg_policies WHERE schemaname='storage' AND tablename='objects'
   AND ((policyname='Academy PDF public published read' AND cmd='SELECT'
       AND qual ILIKE '%academy-pdfs%' AND qual ILIKE '%published%' AND qual ILIKE '%pdf_path%')
    OR (policyname='Academy PDF admin read' AND cmd='SELECT'
       AND qual ILIKE '%academy-pdfs%' AND qual ILIKE '%academy_admins%' AND qual ILIKE '%auth.uid()%')
    OR (policyname='Academy PDF admin upload' AND cmd='INSERT'
       AND with_check ILIKE '%academy-pdfs%' AND with_check ILIKE '%academy_admins%' AND with_check ILIKE '%auth.uid()%')
    OR (policyname='Academy PDF admin delete orphan' AND cmd='DELETE'
       AND qual ILIKE '%academy-pdfs%' AND qual ILIKE '%academy_admins%' AND qual ILIKE '%auth.uid()%'
       AND qual ILIKE '%pdf_path%'))) = 4 AS policies_found,
 (SELECT count(*) FROM pg_policies WHERE schemaname='storage' AND tablename='objects') AS policy_count
),
results AS (
 SELECT 'Table: '||a.name AS security_check,
 CASE WHEN a.rls_ok AND a.grants_ok AND NOT EXISTS(SELECT 1 FROM policy_mismatches m WHERE m.tablename=a.name)
   THEN 'PASS' ELSE 'REVIEW' END AS status,
 concat('RLS: ',CASE WHEN a.rls_ok THEN 'enabled' ELSE 'missing/off' END,
        '; grants: ',CASE WHEN a.grants_ok THEN 'expected' ELSE 'review' END,
        '; policy: ',coalesce((SELECT string_agg(m.policyname,', ' ORDER BY m.policyname) FROM policy_mismatches m WHERE m.tablename=a.name),'expected')) AS detail
 FROM acl_check a
 UNION ALL
 SELECT 'Function: '||signature, CASE WHEN ok THEN 'PASS' ELSE 'REVIEW' END,
 'Execution grants, definer mode, search path and admin guard markers'
 FROM function_checks
 UNION ALL
 SELECT 'PDF storage', CASE WHEN bucket_ok AND rls_ok AND policies_found AND policy_count=4 THEN 'PASS' ELSE 'REVIEW' END,
 concat('Private bucket: ',bucket_ok,'; RLS: ',rls_ok,'; expected policies: ',policies_found,'; total storage policies: ',policy_count)
 FROM storage_checks
 UNION ALL
 SELECT 'Client roles cannot bypass RLS',
 CASE WHEN count(*)=2 AND bool_and(NOT rolbypassrls AND NOT rolsuper) THEN 'PASS' ELSE 'REVIEW' END,
 'anon and authenticated PostgreSQL roles'
 FROM pg_roles WHERE rolname IN ('anon','authenticated')
 UNION ALL
 SELECT 'Additional exposed public tables',
 CASE WHEN count(*)=0 THEN 'PASS' ELSE 'REVIEW' END,
 coalesce(string_agg(c.relname::text,', ' ORDER BY c.relname),'None found')
 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
 WHERE n.nspname='public' AND c.relkind IN ('r','p')
   AND NOT EXISTS(SELECT 1 FROM table_specs t WHERE t.name=c.relname::text)
   AND (has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
        OR has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
        OR has_any_column_privilege('anon',c.oid,'SELECT,INSERT,UPDATE')
        OR has_any_column_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE'))
)
SELECT security_check,status,detail FROM results
ORDER BY CASE status WHEN 'REVIEW' THEN 0 ELSE 1 END,security_check;
