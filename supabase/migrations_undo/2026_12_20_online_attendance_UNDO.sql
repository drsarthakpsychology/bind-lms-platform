-- Undo of 2026_12_20_online_attendance.sql. Safe to run twice. The code keeps working without it.
-- Online present rows already written stay as present (they become ordinary hand marks).
begin;
set local lock_timeout = '5s';
alter table public.clinic_attendance drop constraint if exists clinic_attendance_online_mark_fkey;
alter table public.clinic_attendance drop constraint if exists clinic_attendance_mode_check;
drop index if exists public.clinic_attendance_online_mark;
alter table public.clinic_attendance drop column if exists online_mark_id;
alter table public.clinic_attendance drop column if exists mode;
drop table if exists public.clinic_online_marks;
drop table if exists public.clinic_online_batches;
drop table if exists public.clinic_online_requests;
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_20_online_attendance.sql';
  end if;
end $$;
commit;
