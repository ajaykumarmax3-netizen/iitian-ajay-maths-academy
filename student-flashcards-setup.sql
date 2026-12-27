-- IITian Ajay Maths Academy: private spaced-repetition progress (starter deck).
-- Run the WHOLE query once in the Supabase SQL Editor. Safe to re-run.
-- The only new table is public.academy_flashcard_progress. No existing data is deleted.
begin;
create table if not exists public.academy_flashcard_progress (
  student_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  rating text not null check (rating in ('hard','medium','easy')),
  interval_days integer not null check (interval_days between 1 and 90),
  last_reviewed_on date not null,
  due_on date not null check (due_on = last_reviewed_on + interval_days),
  review_count integer not null check (review_count between 1 and 1000000),
  primary key (student_id, card_id),
  constraint flashcard_starter_deck_id check (card_id in (
    'class11-sets-union',
    'class11-sets-subsets',
    'class11-sets-de-morgan',
    'class11-relations-functions-cartesian-product',
    'class11-relations-functions-relations',
    'class11-relations-functions-functions',
    'class11-trigonometric-functions-identity',
    'class11-trigonometric-functions-addition',
    'class11-trigonometric-functions-cosine-addition',
    'class11-trigonometric-functions-double-angle',
    'class11-complex-numbers-quadratic-equations-quadratic-roots',
    'class11-complex-numbers-quadratic-equations-modulus',
    'class11-complex-numbers-quadratic-equations-vieta',
    'class11-linear-inequalities-sign-reversal',
    'class11-linear-inequalities-interval',
    'class11-permutations-combinations-permutation',
    'class11-permutations-combinations-combination',
    'class11-permutations-combinations-repeated-objects',
    'class11-binomial-theorem-expansion',
    'class11-binomial-theorem-binomial-sum',
    'class11-sequences-series-ap',
    'class11-sequences-series-gp',
    'class11-sequences-series-infinite-gp',
    'class11-sequences-series-sum-of-squares',
    'class11-straight-lines-slope',
    'class11-straight-lines-point-slope',
    'class11-straight-lines-distance',
    'class11-conic-sections-circle',
    'class11-conic-sections-parabola',
    'class11-conic-sections-ellipse',
    'class11-conic-sections-hyperbola',
    'class11-introduction-to-3d-geometry-distance',
    'class11-introduction-to-3d-geometry-midpoint',
    'class11-limits-derivatives-standard-limit',
    'class11-limits-derivatives-power-rule',
    'class11-limits-derivatives-product-rule',
    'class11-limits-derivatives-chain-rule',
    'class11-statistics-mean',
    'class11-statistics-variance',
    'class11-statistics-frequency-mean',
    'class11-probability-complement',
    'class11-probability-union',
    'class12-relations-functions-composition',
    'class12-relations-functions-inverse',
    'class12-inverse-trigonometric-functions-principal-values',
    'class12-inverse-trigonometric-functions-identity',
    'class12-inverse-trigonometric-functions-arctangent',
    'class12-matrices-transpose',
    'class12-matrices-inverse',
    'class12-matrices-2x2-inverse',
    'class12-determinants-2x2-determinant',
    'class12-determinants-multiplication',
    'class12-determinants-transpose',
    'class12-continuity-differentiability-continuity',
    'class12-continuity-differentiability-chain-rule',
    'class12-continuity-differentiability-log-derivative',
    'class12-continuity-differentiability-inverse-trig-derivative',
    'class12-applications-of-derivatives-increasing',
    'class12-applications-of-derivatives-local-extrema',
    'class12-applications-of-derivatives-tangent',
    'class12-integrals-power-rule',
    'class12-integrals-log-integral',
    'class12-integrals-by-parts',
    'class12-integrals-fundamental-theorem',
    'class12-applications-of-integrals-area',
    'class12-applications-of-integrals-between-curves',
    'class12-differential-equations-separable',
    'class12-differential-equations-linear-first-order',
    'class12-differential-equations-solution',
    'class12-vector-algebra-dot-product',
    'class12-vector-algebra-cross-product',
    'class12-vector-algebra-projection',
    'class12-three-dimensional-geometry-line',
    'class12-three-dimensional-geometry-plane',
    'class12-three-dimensional-geometry-distance-to-plane',
    'class12-linear-programming-objective',
    'class12-linear-programming-corner-method',
    'class12-probability-conditional',
    'class12-probability-independence',
    'class12-probability-bayes'
  ))
);
alter table public.academy_flashcard_progress enable row level security;
revoke all on table public.academy_flashcard_progress from public, anon, authenticated;
grant select, insert, update on table public.academy_flashcard_progress to authenticated;

-- These three policy definitions are replaced transactionally, not student records.
drop policy if exists flashcard_select_own on public.academy_flashcard_progress;
drop policy if exists flashcard_insert_own on public.academy_flashcard_progress;
drop policy if exists flashcard_update_own on public.academy_flashcard_progress;
create policy flashcard_select_own on public.academy_flashcard_progress
  for select to authenticated using ((select auth.uid()) = student_id);
create policy flashcard_insert_own on public.academy_flashcard_progress
  for insert to authenticated with check ((select auth.uid()) = student_id);
create policy flashcard_update_own on public.academy_flashcard_progress
  for update to authenticated using ((select auth.uid()) = student_id)
  with check ((select auth.uid()) = student_id);

-- The due-date consistency check is part of the new table.
-- Progress is self-assessed and separate from all test scores and student profiles.
commit;

select case when
  (select relrowsecurity from pg_class where oid = 'public.academy_flashcard_progress'::regclass)
  and not has_table_privilege('anon','public.academy_flashcard_progress','SELECT,INSERT,UPDATE,DELETE')
  and not has_table_privilege('authenticated','public.academy_flashcard_progress','DELETE')
  and has_table_privilege('authenticated','public.academy_flashcard_progress','SELECT')
  and has_table_privilege('authenticated','public.academy_flashcard_progress','INSERT')
  and has_table_privilege('authenticated','public.academy_flashcard_progress','UPDATE')
  and (select count(*) from pg_policies where schemaname='public' and tablename='academy_flashcard_progress')=3
  then 'PASS - Flashcard progress ready' else 'FAIL - Check policies and grants' end as result;
