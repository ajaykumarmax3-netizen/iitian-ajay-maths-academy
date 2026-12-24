-- Run once as project owner after admin-setup.sql.
-- Private PDF bucket, access policies, and material metadata.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('academy-pdfs', 'academy-pdfs', false, 20971520, array['application/pdf'])
on conflict (id) do nothing;
do $$
begin
  if not exists (
    select 1 from storage.buckets
    where id = 'academy-pdfs' and public = false
      and file_size_limit = 20971520
      and allowed_mime_types = array['application/pdf']
  ) then
    raise exception 'Existing academy-pdfs bucket has different settings. Check its privacy, size and MIME restrictions.';
  end if;
end $$;

alter table public.academy_materials
  add column if not exists pdf_path text,
  add column if not exists pdf_name text,
  add column if not exists pdf_bytes bigint;

-- Retire only the two original content-presence and link requirements.
-- Match exact referenced columns, so other checks (title, length, URL) remain.
do $$
declare c record; url_col smallint; body_col smallint; kind_col smallint;
begin
  select attnum into url_col from pg_attribute where attrelid='public.academy_materials'::regclass and attname='url';
  select attnum into body_col from pg_attribute where attrelid='public.academy_materials'::regclass and attname='body';
  select attnum into kind_col from pg_attribute where attrelid='public.academy_materials'::regclass and attname='kind';
  for c in select conname from pg_constraint
    where conrelid='public.academy_materials'::regclass and contype='c'
    and conname in ('academy_materials_check','academy_materials_check1')
    and ((conkey @> array[url_col,body_col] and conkey <@ array[url_col,body_col])
      or (conkey @> array[url_col,kind_col] and conkey <@ array[url_col,kind_col]))
  loop
    execute format('alter table public.academy_materials drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.academy_materials
  drop constraint if exists academy_materials_content_v2,
  drop constraint if exists academy_materials_file_v2,
  drop constraint if exists academy_materials_pdf_metadata;
alter table public.academy_materials
  add constraint academy_materials_content_v2 check (
    url is not null or pdf_path is not null or char_length(trim(body)) > 0
  ),
  add constraint academy_materials_file_v2 check (
    (kind <> 'video' or (url is not null and pdf_path is null))
    and (kind <> 'pdf' or url is not null or pdf_path is not null)
    and (pdf_path is null or url is null)
  ),
  add constraint academy_materials_pdf_metadata check (
    (pdf_path is null and pdf_name is null and pdf_bytes is null)
    or (pdf_path is not null and pdf_name is not null and pdf_bytes is not null
      and pdf_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.]pdf$'
      and char_length(pdf_name) between 1 and 180
      and pdf_name ~* '[.]pdf$'
      and pdf_bytes between 1 and 20971520)
  );
create unique index if not exists academy_materials_pdf_path_unique
  on public.academy_materials(pdf_path) where pdf_path is not null;

-- Private Storage: anyone can download a file only when a matching material
-- is published. Authorized admins can also read their drafts.
drop policy if exists "Academy PDF public published read" on storage.objects;
create policy "Academy PDF public published read" on storage.objects
  for select to anon, authenticated using (
    bucket_id = 'academy-pdfs' and exists (
      select 1 from public.academy_materials m
      where m.pdf_path = storage.objects.name and m.published
    )
  );
drop policy if exists "Academy PDF admin read" on storage.objects;
create policy "Academy PDF admin read" on storage.objects
  for select to authenticated using (
    bucket_id = 'academy-pdfs' and exists (
      select 1 from public.academy_admins a where a.user_id = (select auth.uid())
    )
  );
drop policy if exists "Academy PDF admin upload" on storage.objects;
create policy "Academy PDF admin upload" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'academy-pdfs'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.]pdf$'
    and exists (
      select 1 from public.academy_admins a where a.user_id = (select auth.uid())
    )
  );
-- Storage API deletion only after the material no longer references the file.
drop policy if exists "Academy PDF admin delete orphan" on storage.objects;
create policy "Academy PDF admin delete orphan" on storage.objects
  for delete to authenticated using (
    bucket_id = 'academy-pdfs'
    and exists (
      select 1 from public.academy_admins a where a.user_id = (select auth.uid())
    )
    and not exists (
      select 1 from public.academy_materials m where m.pdf_path = storage.objects.name
    )
  );
commit;
