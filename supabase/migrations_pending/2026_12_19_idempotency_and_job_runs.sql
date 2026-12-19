-- 2026_12_19_idempotency_and_job_runs.sql
-- Paste any time, before or after the website update. Safe to run twice.
-- The website and app keep working without it; they only gain protection once it is in.
--
-- What it adds (four small things, no existing data is changed):
--   1. idempotency_keys: a write sent twice (double tap, retry on a bad network) happens once.
--   2. push_retry:       a phone notification Expo did not take is kept and sent again by the cron.
--   3. job_runs:         every scheduled job writes when it started, ended, and whether it worked.
--   4. submission_files: the same uploaded file can be attached to a hand-in only once.
--
-- All three new tables are for the server only: row security is on with no
-- rules, so signed-in students and visitors can read or write nothing in them.
-- Undo: supabase/migrations_undo/2026_12_19_idempotency_and_job_runs_UNDO.sql
begin;

-- 1. One row per write that carried a key. Kept two days, then removed by the nightly clean-up.
create table if not exists public.idempotency_keys (
  user_id uuid not null references auth.users (id) on delete cascade,
  scope text not null check (char_length(scope) between 1 and 200),
  key text not null check (char_length(key) between 8 and 100),
  status text not null default 'running' check (status in ('running', 'done')),
  request_hash text,
  result jsonb,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  primary key (user_id, scope, key)
);
create index if not exists idempotency_keys_created_at on public.idempotency_keys (created_at);

alter table public.idempotency_keys enable row level security;
revoke all on public.idempotency_keys from anon;
revoke all on public.idempotency_keys from authenticated;

-- 2. Phone notifications that were not sent. Kept 14 days.
--    status: waiting (will be tried again), sending (being tried), sent, gave_up,
--    unsure (the first try may have gone through, so it is never sent again).
create table if not exists public.push_retry (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (char_length(kind) between 1 and 40),
  messages jsonb not null default '[]'::jsonb,
  users jsonb not null default '{}'::jsonb,
  status text not null default 'waiting' check (status in ('waiting', 'sending', 'sent', 'gave_up', 'unsure')),
  attempts integer not null default 0,
  reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  next_at timestamptz not null default now()
);
create index if not exists push_retry_waiting on public.push_retry (next_at) where status = 'waiting';
create index if not exists push_retry_created_at on public.push_retry (created_at);

alter table public.push_retry enable row level security;
revoke all on public.push_retry from anon;
revoke all on public.push_retry from authenticated;

-- 3. One row per run of a scheduled job. ok stays empty while it runs
--    (or for good, when the run was cut off before it could end).
create table if not exists public.job_runs (
  id uuid primary key default gen_random_uuid(),
  job text not null check (char_length(job) between 1 and 60),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ok boolean,
  summary text,
  error text
);
create index if not exists job_runs_job_started on public.job_runs (job, started_at desc);
create index if not exists job_runs_failed on public.job_runs (started_at desc) where ok = false;

alter table public.job_runs enable row level security;
revoke all on public.job_runs from anon;
revoke all on public.job_runs from authenticated;

-- The newest run of each job (what an admin page shows as "last run").
create or replace view public.job_runs_latest
with (security_invoker = true) as
  select distinct on (job) id, job, started_at, finished_at, ok, summary, error
  from public.job_runs
  order by job, started_at desc;
revoke all on public.job_runs_latest from anon;
revoke all on public.job_runs_latest from authenticated;

-- 4. The same file attached to the same hand-in only once. Extra copies of a
--    row (same hand-in, same file) are removed first; the file itself stays.
do $$
begin
  if to_regclass('public.submission_files') is null then
    return;
  end if;
  delete from public.submission_files a
  using public.submission_files b
  where a.submission_id = b.submission_id
    and a.storage_path = b.storage_path
    and (a.created_at, a.id) > (b.created_at, b.id);
  create unique index if not exists submission_files_once on public.submission_files (submission_id, storage_path);
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_19_idempotency_and_job_runs.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_19_idempotency_and_job_runs.sql');
  end if;
end $$;

commit;
