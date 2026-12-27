-- Undo for 2026_12_27_leave_backs.sql: removes the list of Leave presses that were taken back. It cannot be brought back.
-- Leave and Undo go on working. Only paste this if the owner decides to go back. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.clinic_leave_backs;
drop index if exists public.clinic_attendance_tapped;
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_27_leave_backs.sql';
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
