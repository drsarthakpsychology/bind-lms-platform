-- OPD list. Safe to run twice. Only adds.
--
-- Run after 2026_12_20_opd_adaptive.sql.
--
-- The OPD list: which students of a cohort do OPD. Only students on the list
-- (on_list = true) are asked to fill their OPD preferences (the pop-up that
-- cannot be closed). A student taken off (on_list = false) is never asked and
-- is not planned. Empty (null): not decided, as before this step.
-- Until this file is run nobody is on the list, so nobody sees the pop-up.
alter table public.clinic_opd_students add column if not exists on_list boolean;
create index if not exists clinic_opd_students_on_list on public.clinic_opd_students (cohort_id) where on_list is true;

-- Nothing else changes: row level security of clinic_opd_students stays as it is
-- (a student reads only their own row; the server writes with the service role).
--
-- NOTE: the pop-up and the OPD list work only in a cohort with OPD planning set
-- up (a row in clinic_opd_settings). This file does not create one.
