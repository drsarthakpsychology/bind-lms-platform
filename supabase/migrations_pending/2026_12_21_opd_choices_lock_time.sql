-- OPD choices lock now has a time (owner, 21 Dec 2026): "Students can change until 25 Dec, 6:00 pm" (India time).
-- Needs 2026_12_20_opd_choices_lock.sql first. Safe to run more than once.
alter table public.clinic_opd_settings add column if not exists choices_lock_at timestamptz;

-- Dates already saved keep their meaning: they lock at the end of that day (23:59, India time).
update public.clinic_opd_settings
   set choices_lock_at = (choices_lock_on + time '23:59') at time zone 'Asia/Kolkata'
 where choices_lock_on is not null and choices_lock_at is null;

notify pgrst, 'reload schema';
