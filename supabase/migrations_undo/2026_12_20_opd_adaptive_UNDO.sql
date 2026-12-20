-- Undo for 2026_12_20_opd_adaptive.sql.
-- Only paste this if the owner decides to go back. Safe to run twice.
-- The website and app keep working after it, the way they worked before the update.
-- WARNING: it removes everything the update stored: planner runs and history, student OPD
-- profiles and dates away, start dates per internship length, case records (including offline
-- cases entered by admins), case paper records and reminder email settings. The PDF files on
-- Cloudflare R2 are not touched (remove them there if wanted). OPD days, case logs, attendance and
-- every older table are kept; only the columns this update added to them are removed.
begin;
set local lock_timeout = '5s';

drop function if exists public.clinic_opd_apply(uuid, integer, text, uuid, uuid, uuid[], jsonb, jsonb, jsonb, boolean, text, timestamptz, text);

drop table if exists public.clinic_opd_email_sends;
drop table if exists public.clinic_opd_email_settings;
drop table if exists public.clinic_case_papers;
drop table if exists public.clinic_case_records;
drop table if exists public.clinic_opd_events;
drop table if exists public.clinic_opd_away;
drop table if exists public.clinic_opd_student_staff;
drop table if exists public.clinic_opd_students;
drop table if exists public.clinic_opd_start_rules;

drop index if exists public.clinic_opd_assignments_session;
drop index if exists public.clinic_opd_assignments_run;
alter table public.clinic_opd_assignments drop column if exists run_id;
alter table public.clinic_opd_assignments drop column if exists pinned_at;
alter table public.clinic_opd_assignments drop column if exists pinned_by;
alter table public.clinic_opd_assignments drop column if exists pinned;
alter table public.clinic_opd_assignments drop column if exists origin;

alter table public.clinic_case_logs drop column if exists correction_reason;
alter table public.clinic_case_logs drop column if exists corrected_at;
alter table public.clinic_case_logs drop column if exists corrected_by;
alter table public.clinic_case_logs drop column if exists source;

alter table public.clinic_opd_settings drop column if exists doc_kinds;
alter table public.clinic_opd_settings drop column if exists paper_max_mb;
alter table public.clinic_opd_settings drop column if exists offline_doc_days;
alter table public.clinic_opd_settings drop column if exists doc_grace_days;
alter table public.clinic_opd_settings drop column if exists last_applied_hash;
alter table public.clinic_opd_settings drop column if exists last_run_id;
alter table public.clinic_opd_settings drop column if exists last_run_at;
alter table public.clinic_opd_settings drop column if exists dirty_reasons;
alter table public.clinic_opd_settings drop column if exists dirty_at;
alter table public.clinic_opd_settings drop column if exists auto_topups;
alter table public.clinic_opd_settings drop column if exists last_weekly_on;
alter table public.clinic_opd_settings drop column if exists weekly_run_time;
alter table public.clinic_opd_settings drop column if exists weekly_run_day;
alter table public.clinic_opd_settings drop column if exists plan_version;
alter table public.clinic_opd_settings drop column if exists engine_seed;
alter table public.clinic_opd_settings drop column if exists expected_cases_per_visit;
alter table public.clinic_opd_settings drop column if exists bump;
alter table public.clinic_opd_settings drop column if exists max_per_week;
alter table public.clinic_opd_settings drop column if exists min_gain_days;
alter table public.clinic_opd_settings drop column if exists change_budget;
alter table public.clinic_opd_settings drop column if exists notice_days;
alter table public.clinic_opd_settings drop column if exists hold_days;
alter table public.clinic_opd_settings drop column if exists engine_mode;

-- After the columns that point at it.
drop table if exists public.clinic_opd_runs;

alter table public.cohorts drop column if exists reopened_by;
alter table public.cohorts drop column if exists reopened_at;
alter table public.cohorts drop column if exists completed_by;
alter table public.cohorts drop column if exists completed_at;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_20_opd_adaptive.sql';
  end if;
end $$;

commit;
