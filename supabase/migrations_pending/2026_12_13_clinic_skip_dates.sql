-- Removed clinic sessions never come back, and attendance marks can never be deleted with a session. Safe to run twice.
--
-- 1. clinic_timetable_slots.skip_dates: the days a weekly slot must never make
--    again. "Remove this session" adds the day here, and "Make sessions" skips it.
--    Before this step the app keeps such a session in the list as Cancelled.
-- 2. clinic_attendance.session_id: from "on delete cascade" to "on delete restrict",
--    so the database itself refuses to delete a session that has any attendance mark.

alter table public.clinic_timetable_slots add column if not exists skip_dates date[] not null default '{}';

do $$
declare c text;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.clinic_attendance'::regclass
      and confrelid = 'public.clinic_sessions'::regclass
      and contype = 'f'
      and confdeltype <> 'r'
  loop
    execute format('alter table public.clinic_attendance drop constraint %I', c);
  end loop;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.clinic_attendance'::regclass
      and confrelid = 'public.clinic_sessions'::regclass
      and contype = 'f'
  ) then
    alter table public.clinic_attendance
      add constraint clinic_attendance_session_id_fkey
      foreign key (session_id) references public.clinic_sessions (id) on delete restrict;
  end if;
end $$;
