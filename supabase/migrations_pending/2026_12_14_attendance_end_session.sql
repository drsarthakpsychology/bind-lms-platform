-- End session: when the admin pressed End session on a tracked session, and who (14 Dec 2026).
-- Safe to run more than once. Adds two columns only; changes no existing row.
-- The app and the website work before and after this runs. Before it, End session
-- still stops check-in and signs everyone out, but there is no "Ended" state and no Reopen.
-- After it: an ended session takes no scans at all, shows "Ended at ...", and Reopen
-- (same day) starts tracking again and clears only the sign-outs End made.
-- clinic_sessions already has row level security (2026_11_16_clinic.sql); every write
-- goes through the server. Nothing to add for it.

alter table public.clinic_sessions add column if not exists tracking_ended_at timestamptz;
alter table public.clinic_sessions add column if not exists tracking_ended_by uuid references auth.users (id) on delete set null;

do $$
begin
  -- An end is never before its start.
  if not exists (select 1 from pg_constraint where conname = 'clinic_sessions_tracking_end_order') then
    alter table public.clinic_sessions
      add constraint clinic_sessions_tracking_end_order
      check (tracking_ended_at is null or (tracking_started_at is not null and tracking_ended_at >= tracking_started_at));
  end if;
end $$;
