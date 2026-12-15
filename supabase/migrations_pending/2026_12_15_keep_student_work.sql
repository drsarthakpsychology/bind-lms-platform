-- Keep student work: a task that has hand-ins can no longer be deleted by accident.
--
-- PASTE ORDER: paste this only AFTER the website update with the delete guard is
-- live (round 15, "Deletes keep student work"). That update already refuses to
-- delete a course, lecture or task while students have sent work for it, and it
-- shows the admin a plain line when the database refuses too. Pasting this first
-- is still safe for student work, but the admin would see "Could not delete" for
-- such a delete instead of the plain line.
--
-- What it does, in plain words: today, deleting a task also deletes every hand-in
-- sent for it (and deleting a lecture or a course deletes its tasks, so their
-- hand-ins go too). After this file, the database refuses any delete that would
-- take a hand-in with it. Nothing is deleted or changed in the data; only the
-- rule on the link from a hand-in to its task changes from "delete with it" to
-- "refuse".
--
-- Safe to run twice: it finds the link by looking it up (the name is never
-- assumed) and changes it only while it still says "delete with it". The new
-- rule cannot fail on live rows: it is the same link on the same columns, added
-- first without checking old rows, then checked (every hand-in already points at
-- a real task, because the old link guaranteed it).
--
-- Undo (back to "delete with it"): supabase/migrations_undo/2026_12_15_keep_student_work_UNDO.sql

begin;

do $$
declare
  fk record;
begin
  if to_regclass('public.submissions') is null or to_regclass('public.assignments') is null then
    raise notice 'keep_student_work: submissions or assignments table not found; nothing changed';
    return;
  end if;

  for fk in
    select c.conname, c.confdeltype
    from pg_constraint c
    where c.conrelid = 'public.submissions'::regclass
      and c.confrelid = 'public.assignments'::regclass
      and c.contype = 'f'
      and c.conkey = array[(select a.attnum from pg_attribute a where a.attrelid = 'public.submissions'::regclass and a.attname = 'assignment_id')]::smallint[]
  loop
    if fk.confdeltype = 'c' then
      execute format('alter table public.submissions drop constraint %I', fk.conname);
      execute format(
        'alter table public.submissions add constraint %I foreign key (assignment_id) references public.assignments (id) on delete restrict not valid',
        fk.conname
      );
      execute format('alter table public.submissions validate constraint %I', fk.conname);
      raise notice 'keep_student_work: % now refuses deletes that would remove hand-ins', fk.conname;
    else
      raise notice 'keep_student_work: % already does not delete hand-ins (rule %); nothing changed', fk.conname, fk.confdeltype;
    end if;
  end loop;

  if not exists (
    select 1 from pg_constraint c
    where c.conrelid = 'public.submissions'::regclass and c.confrelid = 'public.assignments'::regclass and c.contype = 'f'
  ) then
    raise notice 'keep_student_work: no link from hand-ins to tasks was found; nothing changed. Tell your developer.';
  end if;
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_15_keep_student_work.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_15_keep_student_work.sql');
  end if;
end $$;

commit;
