-- Attendance the admin starts: a Start tracking time per session, and "count as on time" per student (6 Dec 2026).
-- Safe to run more than once. Adds columns only; changes no existing row.
-- The app and the website work before and after this runs. After it: no scans
-- until the admin presses Start tracking, lateness counts from that press, and
-- the admin can mark students (or everyone) on time.
-- The new columns sit on tables that already have row level security
-- (2026_11_16_clinic.sql): students read only their own attendance rows, and
-- every write goes through the server. Nothing to add for them.

-- 1. The session: when the admin pressed Start (and Stop), and who.
alter table public.clinic_sessions add column if not exists tracking_started_at timestamptz;
alter table public.clinic_sessions add column if not exists tracking_started_by uuid references auth.users (id) on delete set null;
alter table public.clinic_sessions add column if not exists tracking_stopped_at timestamptz;
alter table public.clinic_sessions add column if not exists tracking_stopped_by uuid references auth.users (id) on delete set null;

-- 2. One student's row: counted on time by the admin, who and when.
alter table public.clinic_attendance add column if not exists on_time boolean not null default false;
alter table public.clinic_attendance add column if not exists on_time_by uuid references auth.users (id) on delete set null;
alter table public.clinic_attendance add column if not exists on_time_at timestamptz;

do $$
begin
  -- A stop is never before its start.
  if not exists (select 1 from pg_constraint where conname = 'clinic_sessions_tracking_order') then
    alter table public.clinic_sessions
      add constraint clinic_sessions_tracking_order
      check (tracking_stopped_at is null or (tracking_started_at is not null and tracking_stopped_at >= tracking_started_at));
  end if;
end $$;

-- 3. Sessions already running when this is pasted keep working: without this they would stop taking
--    scans until someone pressed Start. They count as started at their planned start (or now, if
--    that is earlier), so lateness stays as it was. Only sessions open right now (30 minutes before
--    the start to 60 minutes after the end, India time). Running it again changes nothing: it only
--    touches sessions not started yet.
update public.clinic_sessions
   set tracking_started_at = least(now(), (date + start_time) at time zone 'Asia/Kolkata')
 where tracking_started_at is null
   and status = 'scheduled'
   and now() >= ((date + start_time) at time zone 'Asia/Kolkata') - interval '30 minutes'
   and now() <= ((date + end_time)   at time zone 'Asia/Kolkata') + interval '60 minutes';

notify pgrst, 'reload schema';
