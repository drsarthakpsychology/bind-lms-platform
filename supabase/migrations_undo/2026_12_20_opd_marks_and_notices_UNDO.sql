-- Undo of 2026_12_20_opd_marks_and_notices.sql. Safe to run twice. The code keeps working without it.
begin;
set local lock_timeout = '5s';
drop function if exists public.clinic_opd_claim_notice(uuid, uuid, uuid[], timestamptz, integer, text);
drop function if exists public.clinic_opd_mark_dirty(uuid, text);
alter table public.clinic_opd_settings drop column if exists dirty_since;
commit;
