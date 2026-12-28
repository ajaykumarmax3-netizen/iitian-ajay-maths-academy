-- Run the entire query after chapter-structure-setup.sql.
-- This function adds sections and written notes as drafts, atomically.
-- Existing content is not updated or deleted.
begin;
create or replace function public.import_chapter_notes(
  p_course text, p_topic text, p_sections jsonb
) returns jsonb
language plpgsql security invoker set search_path = ''
as $bulk$
declare
  s jsonb; n jsonb; section_id_value uuid; section_title text; note_title text;
  note_body text; section_pos integer; note_pos integer; actual_title text;
  section_count integer := 0; note_count integer := 0; new_count integer := 0;
  seen_positions integer[] := array[]::integer[];
begin
  if auth.uid() is null or not exists (
    select 1 from public.academy_admins a where a.user_id=auth.uid()
  ) then raise exception 'Admin access required'; end if;
  if p_course is null or p_course not in ('class11','class12','jee')
     or p_topic is null or char_length(btrim(p_topic)) not between 1 and 120
     or p_topic <> btrim(p_topic)
     or jsonb_typeof(p_sections) is distinct from 'array'
     or pg_column_size(p_sections)>2000000 then raise exception 'Invalid chapter or import data'; end if;
  if jsonb_array_length(p_sections) not between 1 and 30 then
    raise exception 'Use 1 to 30 sections per import'; end if;

  -- Serialize bulk imports of the same chapter; existing constraints and RLS apply.
  perform pg_advisory_xact_lock(hashtextextended('chapter-notes:'||p_course||':'||p_topic,0));
  for s in select value from jsonb_array_elements(p_sections) loop
    if jsonb_typeof(s) is distinct from 'object' then raise exception 'Each section must be an object'; end if;
    if (s - array['position','title','notes']) <> '{}'::jsonb
      or jsonb_typeof(s->'position') is distinct from 'number'
      or coalesce(s->>'position','') !~ '^[1-9][0-9]{0,3}$'
      or jsonb_typeof(s->'title') is distinct from 'string'
      or jsonb_typeof(s->'notes') is distinct from 'array' then raise exception 'Invalid section fields'; end if;
    section_pos := (s->>'position')::integer;
    section_title := btrim(s->>'title');
    if char_length(section_title) not between 1 and 180
      or jsonb_array_length(s->'notes') not between 1 and 100
      or section_pos = any(seen_positions) then raise exception 'Invalid or duplicate section'; end if;
    seen_positions := array_append(seen_positions,section_pos);
    section_id_value := null; actual_title := null;
    select cs.id, cs.title into section_id_value, actual_title
      from public.academy_chapter_sections cs
      where cs.course=p_course and cs.topic=p_topic and cs.position=section_pos;
    if exists(select 1 from public.academy_chapter_sections cs
      where cs.course=p_course and cs.topic=p_topic and cs.position<>section_pos
        and lower(btrim(cs.title))=lower(section_title)) then
      raise exception 'Section title already used at another position: %',section_title; end if;
    if section_id_value is null then
      insert into public.academy_chapter_sections(course,topic,title,position)
        values(p_course,p_topic,section_title,section_pos) returning id into section_id_value;
      new_count := new_count+1;
    elsif lower(btrim(actual_title)) <> lower(section_title) then
      raise exception 'Section position % is occupied by another title',section_pos;
    end if;
    section_count := section_count+1;
    for n in select value from jsonb_array_elements(s->'notes') loop
      note_count := note_count+1;
      if note_count>100 then raise exception 'Use no more than 100 notes per import'; end if;
      if jsonb_typeof(n) is distinct from 'object' then raise exception 'Each note must be an object'; end if;
      if (n - array['order','title','body']) <> '{}'::jsonb
        or jsonb_typeof(n->'order') is distinct from 'number'
        or coalesce(n->>'order','') !~ '^[1-9][0-9]{0,3}$'
        or jsonb_typeof(n->'title') is distinct from 'string'
        or jsonb_typeof(n->'body') is distinct from 'string' then raise exception 'Invalid note fields'; end if;
      note_pos := (n->>'order')::integer;
      note_title := btrim(n->>'title'); note_body := btrim(n->>'body');
      if char_length(note_title) not between 1 and 180 or char_length(note_body) not between 1 and 20000 then
        raise exception 'Note must have a title and 1 to 20000 characters of text'; end if;
      if exists(select 1 from public.academy_materials m where m.section_id=section_id_value
        and (m.item_order=note_pos or lower(btrim(m.title))=lower(note_title))) then
        raise exception 'Duplicate note title or occupied order % in section %',note_pos,section_title; end if;
      insert into public.academy_materials(course,topic,section_id,item_order,kind,title,body,published)
        values(p_course,p_topic,section_id_value,note_pos,'notes',note_title,note_body,false);
    end loop;
  end loop;
  return jsonb_build_object('sections',section_count,'new_sections',new_count,'notes',note_count);
end;
$bulk$;
revoke all on function public.import_chapter_notes(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.import_chapter_notes(text,text,jsonb) to authenticated;
commit;
select case when
  to_regclass('public.academy_chapter_sections') is not null
  and (select relrowsecurity from pg_class where oid='public.academy_materials'::regclass)
  and (select relrowsecurity from pg_class where oid='public.academy_chapter_sections'::regclass)
  and not (select prosecdef from pg_proc where oid='public.import_chapter_notes(text,text,jsonb)'::regprocedure)
  and not has_function_privilege('anon','public.import_chapter_notes(text,text,jsonb)','EXECUTE')
  and has_function_privilege('authenticated','public.import_chapter_notes(text,text,jsonb)','EXECUTE')
then 'PASS - Bulk chapter notes import ready' else 'FAIL - Check bulk import setup' end as result;
