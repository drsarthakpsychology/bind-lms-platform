-- 2026_12_23_attendance_min.sql
-- Lets the admin choose, for each batch, how much attendance a certificate needs (default 75 percent). Only adds one column. Safe to run twice.
-- The website and app keep working without it (they use 75 until it is run).
begin;
set local lock_timeout = '5s';

alter table public.clinic_opd_settings add column if not exists attendance_min smallint not null default 75;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'clinic_opd_settings_attendance_min_check' and conrelid = 'public.clinic_opd_settings'::regclass) then
    alter table public.clinic_opd_settings add constraint clinic_opd_settings_attendance_min_check check (attendance_min between 0 and 100);
  end if;
end $$;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_23_attendance_min.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_23_attendance_min.sql');
  end if;
end $$;

commit;
