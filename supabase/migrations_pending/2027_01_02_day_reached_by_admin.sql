-- Keeps that an admin marked "has reached" for a student on an OPD day, and who. Information only, never attendance.
-- Adds one empty column. Safe to run more than once. The app and the website work before and after it.
begin;
set local lock_timeout = '5s';
-- { "by": the admin, "at": the reached time it belongs to }
alter table public.clinic_day_taps add column if not exists reached_mark jsonb;
commit;
notify pgrst, 'reload schema';
