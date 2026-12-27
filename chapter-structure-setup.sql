-- Structured Chapter Content Management. Run the entire file as project owner.
-- No new study notes, questions or sections are inserted. Existing rows stay intact.
-- DROP POLICY/CONSTRAINT below replaces only definitions, never data.
begin;

create table if not exists public.academy_chapter_sections (
  id uuid primary key default gen_random_uuid(),
  course text not null check (course in ('class11','class12','jee')),
  topic text not null check (char_length(topic) between 1 and 120),
  title text not null check (char_length(trim(title)) between 1 and 180),
  position integer not null check (position between 1 and 9999),
  created_at timestamptz not null default now(),
  unique (course, topic, position),
  unique (course, topic, id)
);
alter table public.academy_materials
  add column if not exists section_id uuid,
  add column if not exists item_order integer not null default 10;
alter table public.academy_materials
  drop constraint if exists academy_materials_section_scope_fk,
  drop constraint if exists academy_materials_item_order_check;
alter table public.academy_materials
  add constraint academy_materials_section_scope_fk
    foreign key (course, topic, section_id)
    references public.academy_chapter_sections(course, topic, id)
    on delete restrict,
  add constraint academy_materials_item_order_check check (item_order between 1 and 9999);
create index if not exists academy_materials_section_idx
  on public.academy_materials(section_id, published, item_order);

alter table public.academy_chapter_sections enable row level security;
revoke all on table public.academy_chapter_sections from public, anon, authenticated;
grant select on table public.academy_chapter_sections to anon, authenticated;
grant insert, update, delete on table public.academy_chapter_sections to authenticated;

drop policy if exists section_public_published on public.academy_chapter_sections;
create policy section_public_published on public.academy_chapter_sections
  for select to anon, authenticated
  using (exists (select 1 from public.academy_materials m
                 where m.section_id = academy_chapter_sections.id and m.published));

drop policy if exists section_admin_manage on public.academy_chapter_sections;
create policy section_admin_manage on public.academy_chapter_sections
  for all to authenticated
  using (exists (select 1 from public.academy_admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.academy_admins a where a.user_id = (select auth.uid())));

commit;

select case when
  (select relrowsecurity from pg_class where oid = 'public.academy_chapter_sections'::regclass)
  and (select relrowsecurity from pg_class where oid = 'public.academy_materials'::regclass)
  and not has_table_privilege('anon','public.academy_chapter_sections','INSERT,UPDATE,DELETE')
  and has_table_privilege('anon','public.academy_chapter_sections','SELECT')
  and has_table_privilege('authenticated','public.academy_chapter_sections','SELECT')
  and has_table_privilege('authenticated','public.academy_chapter_sections','INSERT')
  and has_table_privilege('authenticated','public.academy_chapter_sections','UPDATE')
  and has_table_privilege('authenticated','public.academy_chapter_sections','DELETE')
  and (select count(*) from pg_policies where schemaname='public' and tablename='academy_chapter_sections')=2
  and exists (select 1 from pg_constraint where conrelid='public.academy_materials'::regclass and conname='academy_materials_section_scope_fk' and convalidated)
  then 'PASS - Structured chapter content ready'
  else 'FAIL - Review chapter structure setup'
end as result;
