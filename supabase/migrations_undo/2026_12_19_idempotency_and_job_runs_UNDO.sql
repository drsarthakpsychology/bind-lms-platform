-- Undo for 2026_12_19_idempotency_and_job_runs.sql.
-- Only paste this if the owner decides to go back. Safe to run twice.
-- The website and app keep working after it: writes lose the "sent twice" protection,
-- failed phone notifications are no longer sent again, and job runs are no longer recorded.
-- It removes the records in the three tables below; no student work is touched.
begin;

drop view if exists public.job_runs_latest;
drop table if exists public.job_runs;
drop table if exists public.push_retry;
drop table if exists public.idempotency_keys;
drop index if exists public.submission_files_once;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_19_idempotency_and_job_runs.sql';
  end if;
end $$;

commit;
