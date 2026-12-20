-- 2026_12_20_opd_adaptive.sql
-- OPD by cohort: automatic tentative planning, student availability, case records, case papers, history and reminder emails. Only adds. Safe to run twice.
--
-- Paste outside class hours. If it stops with "lock timeout", wait a minute and paste it again.
-- The website and app keep working without it, and after it
-- nothing changes on its own: automatic planning starts "off" for every cohort
-- and reminder emails start "off". No existing row is removed or renamed.
--
-- What it adds:
--   1. cohorts:                completed stamp (a completed cohort is view only until reopened).
--   2. clinic_opd_settings:    the planner's rules per cohort (hold, notice, change limit, smallest
--                              gain, expected cases per visit, weekly run day and time, small
--                              automatic top-ups, "needs re-planning" mark and reasons, last run).
--   3. clinic_opd_assignments: where a day came from (origin), admin pin, and which run made it.
--   4. clinic_case_logs:       who stated the case count and admin corrections.
--   5. New tables:             start dates per internship length, each student's OPD profile,
--                              dates away, planner runs, OPD history, case records (OPD and
--                              offline), case papers (PDF kept on Cloudflare R2, private), reminder
--                              email settings and a send-once log.
--   6. clinic_opd_apply:       the one safe way to change OPD days (one cohort at a time, all or nothing).
--
-- Row security: on for every new table. Students can read only their own rows of
-- their profile, dates away, case records and papers. Admins can read those.
-- Nobody signed in can write any new table directly; the server does it.
-- Runs, history and email tables are for the server only.
-- Undo: supabase/migrations_undo/2026_12_20_opd_adaptive_UNDO.sql
begin;
-- Fail fast instead of making page reads queue behind this paste.
set local lock_timeout = '5s';

-- -----------------------------------------------------------------------------
-- 1. Cohorts: completed and reopened stamps. "Completed" is status 'ended' with completed_at set.
-- -----------------------------------------------------------------------------
alter table public.cohorts add column if not exists completed_at timestamptz;
alter table public.cohorts add column if not exists completed_by uuid references auth.users (id) on delete set null;
alter table public.cohorts add column if not exists reopened_at timestamptz;
alter table public.cohorts add column if not exists reopened_by uuid references auth.users (id) on delete set null;

-- -----------------------------------------------------------------------------
-- 2. Planner runs (made before the columns that point at it).
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_runs (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  -- weekly: the set day and time; manual: "Plan again now"; finish: a student finished their cases;
  -- missed: a missed day; dirty: marked for re-planning (leave, seats, holiday, status); fill: "Fill now".
  trigger text not null check (trigger in ('weekly', 'manual', 'finish', 'missed', 'dirty', 'fill')),
  reasons text[] not null default '{}' check (cardinality(reasons) <= 50),
  mode text not null check (mode in ('review', 'auto')),
  -- running; applied (written); proposed (review mode, waiting for Apply or Discard); noop (nothing
  -- changed since the last applied run); refused (the checker found broken rules, nothing written);
  -- failed (an error, nothing written); discarded (a proposal thrown away); stale (the days changed
  -- while it ran, nothing written).
  status text not null default 'running' check (status in ('running', 'applied', 'proposed', 'noop', 'refused', 'failed', 'discarded', 'stale')),
  input_hash text check (input_hash is null or char_length(input_hash) <= 64),
  seed bigint,
  plan_version_before integer,
  plan_version_after integer,
  -- waiting, cannotFinish, cannotPlan, free, problems, stats: for the admin board.
  summary jsonb not null default '{}'::jsonb check (jsonb_typeof(summary) = 'object'),
  -- review mode: what Apply will write (deleteIds, inserts, changes).
  proposal jsonb check (proposal is null or jsonb_typeof(proposal) = 'object'),
  -- refused: the broken rules, each { rule, userId, date, batch, text }.
  violations jsonb not null default '[]'::jsonb check (jsonb_typeof(violations) = 'array'),
  error text check (error is null or char_length(error) <= 2000),
  actor uuid references auth.users (id) on delete set null,
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  -- When the admin was told about a refused or failed run (told once).
  alerted_at timestamptz,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
-- Only one run per cohort at a time.
create unique index if not exists clinic_opd_runs_one_running on public.clinic_opd_runs (cohort_id) where status = 'running';
create index if not exists clinic_opd_runs_cohort on public.clinic_opd_runs (cohort_id, started_at desc);
create index if not exists clinic_opd_runs_alert on public.clinic_opd_runs (cohort_id) where status in ('refused', 'failed') and alerted_at is null;

-- -----------------------------------------------------------------------------
-- 3. Planner rules per cohort (on the existing settings row).
-- -----------------------------------------------------------------------------
alter table public.clinic_opd_settings add column if not exists engine_mode text not null default 'off' check (engine_mode in ('off', 'review', 'auto'));
alter table public.clinic_opd_settings add column if not exists hold_days integer not null default 2 check (hold_days between 0 and 14);
alter table public.clinic_opd_settings add column if not exists notice_days integer not null default 2 check (notice_days between 0 and 14);
alter table public.clinic_opd_settings add column if not exists change_budget integer not null default 2 check (change_budget between 0 and 7);
alter table public.clinic_opd_settings add column if not exists min_gain_days integer not null default 2 check (min_gain_days between 1 and 14);
alter table public.clinic_opd_settings add column if not exists max_per_week integer not null default 6 check (max_per_week between 1 and 6);
alter table public.clinic_opd_settings add column if not exists bump text not null default 'high_only' check (bump in ('off', 'high_only'));
-- What the planner expects one visit to bring. Students state the real count after each visit.
-- Added once, starting from each cohort's own "cases in one visit" so the planner and the older screens agree.
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'clinic_opd_settings' and column_name = 'expected_cases_per_visit') then
    alter table public.clinic_opd_settings add column expected_cases_per_visit numeric(4, 2) not null default 2 check (expected_cases_per_visit between 0.5 and 10);
    update public.clinic_opd_settings set expected_cases_per_visit = least(10, greatest(0.5, cases_per_visit));
  end if;
end $$;
alter table public.clinic_opd_settings add column if not exists engine_seed bigint not null default (floor(random() * 2147483647))::bigint;
-- Goes up by one on every schedule write; a write sent with an older number is refused.
alter table public.clinic_opd_settings add column if not exists plan_version integer not null default 0;
-- Weekly automatic plan: day (0 Sunday to 6 Saturday) and time, India time.
alter table public.clinic_opd_settings add column if not exists weekly_run_day smallint not null default 0 check (weekly_run_day between 0 and 6);
alter table public.clinic_opd_settings add column if not exists weekly_run_time time not null default '18:00';
-- The date of the week's run already made (send-once per cohort and week).
alter table public.clinic_opd_settings add column if not exists last_weekly_on date;
-- Small automatic re-plans when a student finishes or misses a day.
alter table public.clinic_opd_settings add column if not exists auto_topups boolean not null default true;
-- "Needs re-planning": set by any change that matters, cleared by a run that saw it.
alter table public.clinic_opd_settings add column if not exists dirty_at timestamptz;
alter table public.clinic_opd_settings add column if not exists dirty_reasons text[] not null default '{}' check (cardinality(dirty_reasons) <= 50);
alter table public.clinic_opd_settings add column if not exists last_run_at timestamptz;
alter table public.clinic_opd_settings add column if not exists last_run_id uuid references public.clinic_opd_runs (id) on delete set null;
alter table public.clinic_opd_settings add column if not exists last_applied_hash text check (last_applied_hash is null or char_length(last_applied_hash) <= 64);
-- Case papers: due this many days after the visit; offline cases this many days after entry.
alter table public.clinic_opd_settings add column if not exists doc_grace_days integer not null default 2 check (doc_grace_days between 0 and 14);
alter table public.clinic_opd_settings add column if not exists offline_doc_days integer not null default 14 check (offline_doc_days between 1 and 90);
alter table public.clinic_opd_settings add column if not exists paper_max_mb integer not null default 15 check (paper_max_mb between 1 and 20);
-- Which papers each case needs: 'case' and optionally 'mmcq'.
alter table public.clinic_opd_settings add column if not exists doc_kinds text[] not null default '{case}' check (doc_kinds <@ array['case', 'mmcq']::text[] and cardinality(doc_kinds) >= 1);

-- -----------------------------------------------------------------------------
-- 4. OPD days: origin, pin, run.
-- -----------------------------------------------------------------------------
-- legacy: made before this update or by the old Generate; round: a preference round;
-- engine: the automatic planner; admin: added or edited by hand (the planner never moves it).
alter table public.clinic_opd_assignments add column if not exists origin text not null default 'legacy' check (origin in ('legacy', 'round', 'engine', 'admin'));
alter table public.clinic_opd_assignments add column if not exists pinned boolean not null default false;
alter table public.clinic_opd_assignments add column if not exists pinned_by uuid references auth.users (id) on delete set null;
alter table public.clinic_opd_assignments add column if not exists pinned_at timestamptz;
alter table public.clinic_opd_assignments add column if not exists run_id uuid references public.clinic_opd_runs (id) on delete set null;
create index if not exists clinic_opd_assignments_session on public.clinic_opd_assignments (cohort_id, date, batch) where state = 'published';
create index if not exists clinic_opd_assignments_run on public.clinic_opd_assignments (run_id) where run_id is not null;
-- Days from a preference round keep that origin.
update public.clinic_opd_assignments set origin = 'round' where origin = 'legacy' and round_id is not null;

-- -----------------------------------------------------------------------------
-- 5. Case logs: the student states how many cases they took; an admin can correct it.
-- -----------------------------------------------------------------------------
alter table public.clinic_case_logs add column if not exists source text not null default 'student' check (source in ('student', 'admin'));
alter table public.clinic_case_logs add column if not exists corrected_by uuid references auth.users (id) on delete set null;
alter table public.clinic_case_logs add column if not exists corrected_at timestamptz;
alter table public.clinic_case_logs add column if not exists correction_reason text check (correction_reason is null or char_length(correction_reason) <= 300);

-- -----------------------------------------------------------------------------
-- 6. Start date per internship length.
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_start_rules (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  duration_key text not null check (duration_key in ('1m', '2m', '3m', 'other')),
  start_date date not null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (cohort_id, duration_key)
);

-- -----------------------------------------------------------------------------
-- 7. Each student's OPD profile in a cohort.
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_students (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'on_hold', 'finished_by_admin', 'withdrawn')),
  -- Internship length: 1, 2 or 3 months, or other (then weeks).
  duration_key text check (duration_key is null or duration_key in ('1m', '2m', '3m', 'other')),
  duration_weeks integer check (duration_weeks is null or duration_weeks between 1 and 52),
  -- Time of day: morning, evening or either.
  shift text check (shift is null or shift in ('morning', 'evening', 'both')),
  -- Admin overrides of the start rule and of the internship end.
  start_override date,
  end_override date,
  -- The student saved their details once; after that only the admin changes length and time of day.
  details_saved_at timestamptz,
  details_locked boolean not null default false,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (cohort_id, user_id),
  check (duration_key is distinct from 'other' or duration_weeks is not null),
  check (end_override is null or start_override is null or end_override >= start_override)
);
create index if not exists clinic_opd_students_user on public.clinic_opd_students (user_id);

-- Staff-only details of a student (students never read these): priority, the admin's note,
-- and the student's expected cases per visit when an admin sets one.
create table if not exists public.clinic_opd_student_staff (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  priority text not null default 'normal' check (priority in ('high', 'normal', 'low')),
  note text check (note is null or char_length(note) <= 500),
  cases_per_visit_override numeric(4, 2) check (cases_per_visit_override is null or cases_per_visit_override between 0.5 and 10),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (cohort_id, user_id)
);

-- -----------------------------------------------------------------------------
-- 8. Dates a student cannot come (their own) and dates an admin blocks.
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_away (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  kind text not null default 'away' check (kind in ('away', 'blocked')),
  reason text check (reason is null or char_length(reason) <= 300),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (cohort_id, user_id, date)
);
create index if not exists clinic_opd_away_user on public.clinic_opd_away (user_id, date);

-- -----------------------------------------------------------------------------
-- 9. OPD history: every automatic and manual change (also the planner's change limit and
--    "do not give back within 48 hours" come from here).
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_events (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  -- The student it is about (empty for cohort-wide changes such as a rule).
  user_id uuid references auth.users (id) on delete cascade,
  entity text not null default 'assignment' check (entity in ('assignment', 'student', 'case', 'paper', 'rule', 'cohort', 'run', 'email')),
  entity_id uuid,
  -- The OPD day (no link: the day may be gone).
  assignment_id uuid,
  -- added, removed, moved, pinned, unpinned, priority, start_date, availability, case_added, case_corrected,
  -- case_void, paper_uploaded, paper_opened, paper_downloaded, paper_approved, paper_changes, paper_rejected,
  -- paper_relinked, mode, rules, completed, reopened, reminder_sent ...
  action text not null check (char_length(action) between 1 and 40),
  -- The planner's change code (added_need, pulled_forward, released_done ...).
  code text check (code is null or char_length(code) <= 40),
  auto boolean not null default false,
  -- Uses one of the student's automatic moves for the week.
  counts_to_budget boolean not null default false,
  forced boolean not null default false,
  from_date date,
  from_batch text check (from_batch is null or from_batch in ('morning', 'evening')),
  to_date date,
  to_batch text check (to_batch is null or to_batch in ('morning', 'evening')),
  run_id uuid references public.clinic_opd_runs (id) on delete set null,
  actor uuid references auth.users (id) on delete set null,
  before jsonb,
  after jsonb,
  reason text check (reason is null or char_length(reason) <= 500),
  facts jsonb not null default '{}'::jsonb check (jsonb_typeof(facts) = 'object'),
  -- The student was told (claimed once).
  notified_at timestamptz,
  notification_key text check (notification_key is null or char_length(notification_key) <= 200),
  channels text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists clinic_opd_events_cohort on public.clinic_opd_events (cohort_id, created_at desc);
create index if not exists clinic_opd_events_user on public.clinic_opd_events (cohort_id, user_id, created_at desc);
create index if not exists clinic_opd_events_run on public.clinic_opd_events (run_id) where run_id is not null;
create index if not exists clinic_opd_events_unsent on public.clinic_opd_events (cohort_id, created_at) where notified_at is null and user_id is not null and entity = 'assignment';

-- -----------------------------------------------------------------------------
-- 10. Case records: one row per case. The one count of "cases done" (OPD and offline).
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_case_records (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  -- opd: from a visit's stated count; offline: entered by an admin for work done before the app;
  -- admin: a missing case added by an admin.
  source text not null check (source in ('opd', 'offline', 'admin')),
  assignment_id uuid references public.clinic_opd_assignments (id) on delete set null,
  log_id uuid references public.clinic_case_logs (id) on delete set null,
  -- 1..N within one visit, so a log sent twice never makes duplicates.
  slot smallint check (slot is null or slot between 1 and 50),
  -- Admin offline entries made together share this id.
  entry_id uuid,
  case_date date not null,
  -- No patient names (the screen says so).
  label text check (label is null or char_length(label) <= 80),
  -- completed; verified (offline, checked by an admin); void (marked not done).
  completion text not null default 'completed' check (completion in ('completed', 'verified', 'void')),
  verified_by uuid references auth.users (id) on delete set null,
  verified_at timestamptz,
  remarks text check (remarks is null or char_length(remarks) <= 500),
  void_reason text check (void_reason is null or char_length(void_reason) <= 300),
  voided_by uuid references auth.users (id) on delete set null,
  voided_at timestamptz,
  -- The case paper is due by the end of this day (India time).
  paper_due_on date,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (completion <> 'void' or voided_at is not null)
);
create unique index if not exists clinic_case_records_slot on public.clinic_case_records (assignment_id, slot) where assignment_id is not null and slot is not null;
create index if not exists clinic_case_records_user on public.clinic_case_records (cohort_id, user_id);
create index if not exists clinic_case_records_user_only on public.clinic_case_records (user_id);
create index if not exists clinic_case_records_due on public.clinic_case_records (cohort_id, paper_due_on) where completion <> 'void';

-- -----------------------------------------------------------------------------
-- 11. Case papers: one row per uploaded PDF version. The file is on Cloudflare R2 under the
--     private prefix opd-papers/ and is only ever read through the server.
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_case_papers (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.clinic_case_records (id) on delete restrict,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null default 'case' check (kind in ('case', 'mmcq', 'other')),
  version integer not null default 1 check (version between 1 and 100),
  -- opd-papers/<cohort>/<user>/<case>/<paper>.pdf
  r2_key text not null unique check (r2_key ~ '^opd-papers/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.pdf$'),
  bytes integer check (bytes is null or bytes between 1 and 20971520),
  sha256 text check (sha256 is null or sha256 ~ '^[0-9a-f]{64}$'),
  original_name text check (original_name is null or char_length(original_name) <= 200),
  -- uploading (place given, not finished); submitted; under_review (a reviewer opened it); approved;
  -- changes_requested; rejected; superseded (a newer version came); abandoned (never finished).
  status text not null default 'uploading' check (status in ('uploading', 'submitted', 'under_review', 'approved', 'changes_requested', 'rejected', 'superseded', 'abandoned')),
  -- The same id on a retry gives the same row.
  client_id uuid,
  -- Copied from the case when uploaded, and whether it came after that.
  due_on date,
  late boolean not null default false,
  uploaded_at timestamptz,
  reviewer_id uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  review_note text check (review_note is null or char_length(review_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (case_id, kind, version),
  check (status = 'uploading' or status = 'abandoned' or (bytes is not null and sha256 is not null and uploaded_at is not null)),
  check (status not in ('changes_requested', 'rejected') or review_note is not null)
);
create unique index if not exists clinic_case_papers_client on public.clinic_case_papers (user_id, client_id) where client_id is not null;
-- At most one live paper of a kind per case (the older one becomes superseded first).
create unique index if not exists clinic_case_papers_live on public.clinic_case_papers (case_id, kind) where status in ('submitted', 'under_review', 'approved', 'changes_requested');
create index if not exists clinic_case_papers_review on public.clinic_case_papers (cohort_id, status, uploaded_at);
create index if not exists clinic_case_papers_user on public.clinic_case_papers (user_id, created_at desc);
create index if not exists clinic_case_papers_stuck on public.clinic_case_papers (created_at) where status = 'uploading';

-- -----------------------------------------------------------------------------
-- 12. Reminder emails: "check your OPD schedule" every few days. Off until switched on.
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_email_settings (
  cohort_id uuid primary key references public.cohorts (id) on delete cascade,
  enabled boolean not null default false,
  every_days integer not null default 3 check (every_days between 1 and 14),
  send_time time not null default '18:00',
  -- active: students still doing OPD; all: every student in the cohort.
  audience text not null default 'active' check (audience in ('active', 'all')),
  subject text check (subject is null or char_length(subject) between 1 and 150),
  body text check (body is null or char_length(body) between 1 and 3000),
  last_run_on date,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- One row per student per period: a second run in the same period sends nothing.
-- period_key = floor(days since 2026-01-01 / every_days).
create table if not exists public.clinic_opd_email_sends (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  period_key integer not null check (period_key >= 0),
  status text not null default 'claimed' check (status in ('claimed', 'sent', 'failed', 'skipped')),
  claimed_at timestamptz not null default now(),
  sent_at timestamptz,
  provider_id text check (provider_id is null or char_length(provider_id) <= 200),
  error text check (error is null or char_length(error) <= 500),
  primary key (cohort_id, user_id, period_key)
);
create index if not exists clinic_opd_email_sends_claimed on public.clinic_opd_email_sends (claimed_at) where status = 'claimed';

-- -----------------------------------------------------------------------------
-- 13. Case records from existing case logs (one per stated case). Idempotent by (assignment, slot).
--     No paper due date: cases logged before papers existed are never "overdue".
-- -----------------------------------------------------------------------------
insert into public.clinic_case_records (cohort_id, user_id, source, assignment_id, log_id, slot, case_date, paper_due_on, created_at)
select l.cohort_id, l.user_id, 'opd', l.assignment_id, l.id, g.slot::smallint, l.date,
       null,
       l.created_at
from public.clinic_case_logs l
cross join lateral generate_series(1, l.cases) as g(slot)
where l.cases > 0 and not l.absent
on conflict (assignment_id, slot) where assignment_id is not null and slot is not null do nothing;

-- -----------------------------------------------------------------------------
-- 14. Row security.
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'clinic_opd_start_rules', 'clinic_opd_students', 'clinic_opd_student_staff', 'clinic_opd_away', 'clinic_opd_runs', 'clinic_opd_events',
    'clinic_case_records', 'clinic_case_papers', 'clinic_opd_email_settings', 'clinic_opd_email_sends'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke all on public.%I from authenticated', t);
  end loop;

  -- Admins (Super Admin and View Admin) read these. Nobody signed in writes them directly.
  foreach t in array array['clinic_opd_start_rules', 'clinic_opd_students', 'clinic_opd_student_staff', 'clinic_opd_away', 'clinic_case_records', 'clinic_case_papers'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_select', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_admin()))', t || '_admin_select', t);
  end loop;

  -- Students read their own rows (never clinic_opd_student_staff).
  foreach t in array array['clinic_opd_students', 'clinic_opd_away', 'clinic_case_records', 'clinic_case_papers'] loop
    execute format('drop policy if exists %I on public.%I', t || '_own_select', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t || '_own_select', t);
  end loop;
  -- clinic_opd_runs, clinic_opd_events, clinic_opd_email_settings, clinic_opd_email_sends:
  -- server only (row security on, no rules, no rights).
end $$;

-- -----------------------------------------------------------------------------
-- 15. clinic_opd_apply: the one safe write path for OPD days.
--
--   One cohort, one transaction, under a per-cohort lock. Refuses (and writes nothing) when:
--     no_settings  the cohort has no OPD settings
--     completed    the cohort is completed (reopen it first)
--     engine_off   a planner write while automatic planning is off
--     stale        the days changed since they were read (p_version is old)
--     refused      a row may not be removed or added (logged, attended, pinned, past, Sunday ...)
--                  or a history row is about someone not in the cohort
--     conflict     the student already has a day on that date
--     over_seats   a session would hold more people than seats (unless p_allow_over)
--   On success it writes the days, the pins and the history rows, raises plan_version by one,
--   marks the run applied and returns the new rows' ids.
--
--   p_insert: [{ "user_id", "date", "batch", "pinned"? }]
--   p_pin:    [{ "id", "pinned" }] (admin only)
--   p_events: [{ "user_id", "action", "code", "auto", "counts_to_budget", "forced", "assignment_id",
--                "from_date", "from_batch", "to_date", "to_batch", "reason", "facts", "before", "after",
--                "entity", "entity_id" }]
--             an event with no assignment_id gets the id of the day inserted for the same student,
--             date and time of day.
-- -----------------------------------------------------------------------------
create or replace function public.clinic_opd_apply(
  p_cohort uuid,
  p_version integer,
  p_origin text,
  p_actor uuid default null,
  p_run uuid default null,
  p_delete uuid[] default '{}',
  p_insert jsonb default '[]'::jsonb,
  p_pin jsonb default '[]'::jsonb,
  p_events jsonb default '[]'::jsonb,
  p_allow_over boolean default false,
  p_input_hash text default null,
  p_dirty_seen timestamptz default null,
  p_mark_dirty text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s record;
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_delete uuid[] := coalesce(p_delete, '{}');
  v_insert jsonb := coalesce(p_insert, '[]'::jsonb);
  v_pin jsonb := coalesce(p_pin, '[]'::jsonb);
  v_events jsonb := coalesce(p_events, '[]'::jsonb);
  v_bad jsonb;
  v_over jsonb;
  v_new jsonb := '[]'::jsonb;
  v_deleted integer := 0;
  v_inserted integer := 0;
  v_pinned integer := 0;
  v_logged integer := 0;
  v_version integer;
begin
  if p_cohort is null or p_version is null or p_origin is null or p_origin not in ('engine', 'admin') then
    raise exception 'clinic_opd_apply: cohort, version and origin (engine or admin) are required';
  end if;
  if jsonb_typeof(v_insert) <> 'array' or jsonb_typeof(v_pin) <> 'array' or jsonb_typeof(v_events) <> 'array' then
    raise exception 'clinic_opd_apply: p_insert, p_pin and p_events must be arrays';
  end if;
  if p_origin = 'engine' and jsonb_array_length(v_pin) > 0 then
    raise exception 'clinic_opd_apply: the planner cannot pin';
  end if;

  -- One writer per cohort at a time (released at the end of the transaction).
  perform pg_advisory_xact_lock(hashtextextended('clinic_opd_apply:' || p_cohort::text, 0));

  select o.cohort_id, o.seats, o.holidays, o.engine_mode, o.plan_version, o.dirty_at, c.completed_at
    into s
    from public.clinic_opd_settings o
    join public.cohorts c on c.id = o.cohort_id
   where o.cohort_id = p_cohort
     for update of o;
  if not found then
    return jsonb_build_object('ok', false, 'status', 'no_settings');
  end if;
  if s.completed_at is not null then
    return jsonb_build_object('ok', false, 'status', 'completed');
  end if;
  if p_origin = 'engine' and s.engine_mode = 'off' then
    return jsonb_build_object('ok', false, 'status', 'engine_off');
  end if;
  if s.plan_version <> p_version then
    return jsonb_build_object('ok', false, 'status', 'stale', 'version', s.plan_version);
  end if;

  -- Rows that may not be removed. Never: past days, logged days, days with counted cases, attended days.
  -- The planner also never removes pinned or admin days.
  select jsonb_agg(jsonb_build_object('id', d.id, 'why', d.why) order by d.id) into v_bad
  from (
    select x.id,
      case
        when a.id is null then 'not_found'
        when a.state <> 'published' then 'not_published'
        when a.date < v_today then 'past'
        when exists (select 1 from public.clinic_case_logs l where l.assignment_id = a.id) then 'logged'
        when exists (select 1 from public.clinic_case_records r where r.assignment_id = a.id and r.completion <> 'void') then 'has_cases'
        when exists (
          select 1 from public.clinic_attendance t
          join public.clinic_sessions cs on cs.id = t.session_id
          where t.user_id = a.user_id and t.in_at is not null and cs.date = a.date
            and cs.kind = 'opd_' || a.batch and a.cohort_id = any (cs.cohort_ids)
        ) then 'attended'
        when p_origin = 'engine' and (a.pinned or a.origin = 'admin') then 'protected'
      end as why
    from unnest(v_delete) as x(id)
    left join public.clinic_opd_assignments a on a.id = x.id and a.cohort_id = p_cohort
  ) d
  where d.why is not null;
  if v_bad is not null then
    return jsonb_build_object('ok', false, 'status', 'refused', 'rows', v_bad);
  end if;

  -- Rows that may not be added. Never: not a member, Sunday, a holiday. The planner never adds a past day.
  select jsonb_agg(jsonb_build_object('user_id', d.user_id, 'date', d.date, 'batch', d.batch, 'why', d.why)) into v_bad
  from (
    select i.user_id, i.date, i.batch,
      case
        when i.user_id is null or i.date is null or i.batch is null or i.batch not in ('morning', 'evening') then 'bad_row'
        when not exists (select 1 from public.cohort_members m where m.cohort_id = p_cohort and m.user_id = i.user_id) then 'not_member'
        when extract(dow from i.date) = 0 then 'sunday'
        when i.date = any (s.holidays) then 'holiday'
        when p_origin = 'engine' and i.date < v_today then 'past'
      end as why
    from jsonb_to_recordset(v_insert) as i(user_id uuid, date date, batch text, pinned boolean)
  ) d
  where d.why is not null;
  if v_bad is not null then
    return jsonb_build_object('ok', false, 'status', 'refused', 'rows', v_bad);
  end if;

  -- History rows must be about a student of this cohort (or about no one).
  select jsonb_agg(jsonb_build_object('user_id', e.user_id, 'why', 'event_not_member')) into v_bad
  from jsonb_to_recordset(v_events) as e(user_id uuid)
  where e.user_id is not null
    and not exists (select 1 from public.cohort_members m where m.cohort_id = p_cohort and m.user_id = e.user_id);
  if v_bad is not null then
    return jsonb_build_object('ok', false, 'status', 'refused', 'rows', v_bad);
  end if;

  -- Write. A clash or a full session undoes everything in this block.
  begin
    delete from public.clinic_opd_assignments a
     where a.cohort_id = p_cohort and a.id = any (v_delete);
    get diagnostics v_deleted = row_count;

    with ins as (
      insert into public.clinic_opd_assignments (cohort_id, user_id, date, batch, state, source, origin, pinned, pinned_by, pinned_at, run_id, published_at, created_by)
      select p_cohort, i.user_id, i.date, i.batch, 'published', 'new', p_origin,
             coalesce(i.pinned, false) and p_origin = 'admin',
             case when coalesce(i.pinned, false) and p_origin = 'admin' then p_actor end,
             case when coalesce(i.pinned, false) and p_origin = 'admin' then now() end,
             p_run, now(), p_actor
      from jsonb_to_recordset(v_insert) as i(user_id uuid, date date, batch text, pinned boolean)
      returning id, user_id, date, batch
    )
    select coalesce(jsonb_agg(jsonb_build_object('id', ins.id, 'user_id', ins.user_id, 'date', ins.date, 'batch', ins.batch)), '[]'::jsonb), count(*)
      into v_new, v_inserted
      from ins;

    update public.clinic_opd_assignments a
       set pinned = p.pinned,
           pinned_by = case when p.pinned then p_actor end,
           pinned_at = case when p.pinned then now() end
      from jsonb_to_recordset(v_pin) as p(id uuid, pinned boolean)
     where a.id = p.id and a.cohort_id = p_cohort and a.state = 'published' and p.pinned is not null and a.pinned is distinct from p.pinned;
    get diagnostics v_pinned = row_count;

    -- Seats, counted again for every session a row was added to.
    select jsonb_agg(jsonb_build_object('date', o.date, 'batch', o.batch, 'used', o.used, 'seats', o.seats) order by o.date, o.batch) into v_over
    from (
      select t.date, t.batch, count(a.id) as used,
             coalesce(floor(nullif(s.seats -> extract(dow from t.date)::int::text ->> t.batch, '')::numeric)::int, 0) as seats
      from (select distinct i.date, i.batch from jsonb_to_recordset(v_insert) as i(date date, batch text)) t
      join public.clinic_opd_assignments a
        on a.cohort_id = p_cohort and a.state = 'published' and a.date = t.date and a.batch = t.batch
      group by t.date, t.batch
    ) o
    where o.used > o.seats;
    if v_over is not null and not coalesce(p_allow_over, false) then
      raise exception using errcode = 'P0001', message = 'clinic_opd_apply:over_seats';
    end if;
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'status', 'conflict');
    when raise_exception then
      if sqlerrm = 'clinic_opd_apply:over_seats' then
        return jsonb_build_object('ok', false, 'status', 'over_seats', 'sessions', v_over);
      end if;
      raise;
  end;

  -- History rows.
  insert into public.clinic_opd_events (cohort_id, user_id, entity, entity_id, assignment_id, action, code, auto, counts_to_budget, forced,
                                        from_date, from_batch, to_date, to_batch, run_id, actor, before, after, reason, facts)
  select p_cohort, e.user_id, coalesce(e.entity, 'assignment'), e.entity_id,
         coalesce(e.assignment_id, (select (n.v ->> 'id')::uuid from jsonb_array_elements(v_new) as n(v)
                                     where (n.v ->> 'user_id')::uuid = e.user_id and (n.v ->> 'date')::date = e.to_date and n.v ->> 'batch' = e.to_batch limit 1)),
         e.action, e.code, coalesce(e.auto, p_origin = 'engine'), coalesce(e.counts_to_budget, false), coalesce(e.forced, false),
         e.from_date, e.from_batch, e.to_date, e.to_batch, p_run, p_actor, e.before, e.after, left(e.reason, 500), coalesce(e.facts, '{}'::jsonb)
  from jsonb_to_recordset(v_events) as e(user_id uuid, entity text, entity_id uuid, assignment_id uuid, action text, code text, auto boolean,
                                          counts_to_budget boolean, forced boolean, from_date date, from_batch text, to_date date, to_batch text,
                                          reason text, facts jsonb, before jsonb, after jsonb);
  get diagnostics v_logged = row_count;

  update public.clinic_opd_settings o
     set plan_version = o.plan_version + 1,
         last_run_at = case when p_origin = 'engine' then now() else o.last_run_at end,
         last_run_id = case when p_origin = 'engine' and p_run is not null then p_run else o.last_run_id end,
         last_applied_hash = case when p_origin = 'engine' and p_input_hash is not null then left(p_input_hash, 64) else o.last_applied_hash end,
         dirty_at = case
           when p_mark_dirty is not null then now()
           when p_origin = 'engine' and o.dirty_at is not distinct from p_dirty_seen then null
           else o.dirty_at end,
         dirty_reasons = case
           when p_mark_dirty is not null then (array(select distinct r from unnest(o.dirty_reasons || array[left(p_mark_dirty, 60)]) r order by r))[1:50]
           when p_origin = 'engine' and o.dirty_at is not distinct from p_dirty_seen then '{}'
           else o.dirty_reasons end
   where o.cohort_id = p_cohort
  returning o.plan_version into v_version;

  if p_run is not null then
    update public.clinic_opd_runs r
       set status = 'applied', finished_at = now(), plan_version_before = p_version, plan_version_after = v_version,
           input_hash = coalesce(left(p_input_hash, 64), r.input_hash)
     where r.id = p_run and r.cohort_id = p_cohort;
  end if;

  return jsonb_build_object('ok', true, 'status', 'applied', 'version', v_version,
                            'deleted', v_deleted, 'inserted', v_inserted, 'pinned', v_pinned, 'events', v_logged,
                            'rows', v_new, 'overSeats', coalesce(v_over, '[]'::jsonb));
end;
$$;

revoke all on function public.clinic_opd_apply(uuid, integer, text, uuid, uuid, uuid[], jsonb, jsonb, jsonb, boolean, text, timestamptz, text) from public;
revoke all on function public.clinic_opd_apply(uuid, integer, text, uuid, uuid, uuid[], jsonb, jsonb, jsonb, boolean, text, timestamptz, text) from anon;
revoke all on function public.clinic_opd_apply(uuid, integer, text, uuid, uuid, uuid[], jsonb, jsonb, jsonb, boolean, text, timestamptz, text) from authenticated;
grant execute on function public.clinic_opd_apply(uuid, integer, text, uuid, uuid, uuid[], jsonb, jsonb, jsonb, boolean, text, timestamptz, text) to service_role;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_opd_adaptive.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_opd_adaptive.sql');
  end if;
end $$;

commit;
