-- Undo for 2026_12_15_keep_student_work.sql: deleting a task deletes its hand-ins again (the old rule).
-- Only paste this if the owner decides to go back. Safe to run twice.
begin;

do $$
declare
  fk record;
begin
  if to_regclass('public.submissions') is null or to_regclass('public.assignments') is null then
    return;
  end if;
  for fk in
    select c.conname, c.confdeltype
    from pg_constraint c
    where c.conrelid = 'public.submissions'::regclass
      and c.confrelid = 'public.assignments'::regclass
      and c.contype = 'f'
  loop
    if fk.confdeltype <> 'c' then
      execute format('alter table public.submissions drop constraint %I', fk.conname);
      execute format(
        'alter table public.submissions add constraint %I foreign key (assignment_id) references public.assignments (id) on delete cascade not valid',
        fk.conname
      );
      execute format('alter table public.submissions validate constraint %I', fk.conname);
    end if;
  end loop;
end $$;

commit;
