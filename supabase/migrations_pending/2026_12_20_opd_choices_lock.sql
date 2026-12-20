-- OPD choices lock (owner, 20 Dec 2026): "Students can change choices until <date>".
-- After that date students see their OPD choices read only; admins can still change them.
-- Null (the default) means no lock. Safe to run more than once.
alter table public.clinic_opd_settings add column if not exists choices_lock_on date;

-- One-tap Undo after publishing an OPD schedule: the round remembers the live
-- OPD days it replaced, so Undo can put them back. Safe to run more than once.
alter table public.clinic_opd_rounds add column if not exists undo jsonb;
