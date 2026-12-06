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

notify pgrst, 'reload schema';
