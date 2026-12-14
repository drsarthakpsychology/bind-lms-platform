-- OPD preference rounds: students say morning or evening, days and dates away; the admin makes, previews and publishes a schedule with teams. Safe to run twice.
--
-- Only adds: new tables, new columns, new indexes and policies. Nothing is
-- deleted. Run after 2026_12_06_opd_teams.sql. Row level security as on the
-- other clinic tables: any admin reads, only the Super Admin writes through
-- RLS, a student reads only their own answer. The server writes with the
-- service role after its own checks (src/lib/clinic/rounds.ts,
-- src/lib/clinic/change-requests.ts).

-- 1. Rounds: one per schedule period. `plan` holds the draft schedule (every
-- student's days), so students have no policy on this table.
create table if not exists public.clinic_opd_rounds (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  status text not null default 'collecting'
    check (status in ('collecting', 'closed', 'draft', 'publishing', 'published', 'cancelled')),
  prefs_close_at timestamptz not null,
  start_date date not null,
  end_date date not null,
  max_unavailable integer not null default 8 check (max_unavailable between 0 and 60),
  lead_ids uuid[] not null default '{}',
  params jsonb not null default '{}'::jsonb,
  seed bigint,
  plan jsonb,
  before jsonb,
  locks jsonb not null default '{}'::jsonb,
  edits integer not null default 0,
  inputs_hash text,
  made_at timestamptz,
  made_by uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  published_by uuid references auth.users (id) on delete set null,
  notified_at timestamptz,
  last_day_sent_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clinic_opd_rounds_dates check (end_date >= start_date and end_date - start_date <= 366)
);
create index if not exists clinic_opd_rounds_cohort on public.clinic_opd_rounds (cohort_id, created_at desc);
-- At most one round being worked on per cohort.
create unique index if not exists clinic_opd_rounds_live on public.clinic_opd_rounds (cohort_id)
  where status in ('collecting', 'closed', 'draft', 'publishing');

-- 2. One student's answer for a round.
create table if not exists public.clinic_opd_round_prefs (
  round_id uuid not null references public.clinic_opd_rounds (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  time_pref text not null check (time_pref in ('morning', 'evening', 'either')),
  weekdays smallint[] not null default '{}' check (weekdays <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  unavailable date[] not null default '{}' check (cardinality(unavailable) <= 60),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  set_by uuid references auth.users (id) on delete set null,
  primary key (round_id, user_id)
);
create index if not exists clinic_opd_round_prefs_user on public.clinic_opd_round_prefs (user_id, cohort_id);

-- 3. Teams: which round made them, archived instead of deleted, one chat link.
alter table public.clinic_teams add column if not exists round_id uuid references public.clinic_opd_rounds (id) on delete set null;
alter table public.clinic_teams add column if not exists archived_at timestamptz;
alter table public.clinic_teams add column if not exists chat_link text;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'clinic_teams_chat_link_check') then
    alter table public.clinic_teams add constraint clinic_teams_chat_link_check
      check (chat_link is null or (char_length(chat_link) <= 300 and chat_link like 'https://%'));
  end if;
end $$;
create index if not exists clinic_teams_live on public.clinic_teams (cohort_id, batch, position) where archived_at is null;

-- 4. OPD days: the round and the team the student comes with that day.
alter table public.clinic_opd_assignments add column if not exists round_id uuid references public.clinic_opd_rounds (id) on delete set null;
alter table public.clinic_opd_assignments add column if not exists team_id uuid references public.clinic_teams (id) on delete set null;
create index if not exists clinic_opd_assignments_round on public.clinic_opd_assignments (round_id);

-- 5. Change requests share the fixed weekday request queue.
alter table public.clinic_day_requests add column if not exists kind text not null default 'weekday';
alter table public.clinic_day_requests add column if not exists round_id uuid references public.clinic_opd_rounds (id) on delete set null;
alter table public.clinic_day_requests add column if not exists from_date date;
alter table public.clinic_day_requests add column if not exists to_batch text;
alter table public.clinic_day_requests add column if not exists applied jsonb;
alter table public.clinic_day_requests alter column weekday drop not null;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'clinic_day_requests_kind_check') then
    alter table public.clinic_day_requests add constraint clinic_day_requests_kind_check
      check (kind in ('weekday', 'date', 'batch', 'other'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'clinic_day_requests_to_batch_check') then
    alter table public.clinic_day_requests add constraint clinic_day_requests_to_batch_check
      check (to_batch is null or to_batch in ('morning', 'evening'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'clinic_day_requests_weekday_kind') then
    alter table public.clinic_day_requests add constraint clinic_day_requests_weekday_kind
      check (kind <> 'weekday' or weekday is not null);
  end if;
end $$;
-- A finished (approved) change request must not stop the student asking again,
-- so the "one open request" index now counts only waiting requests and approved
-- fixed weekdays. The new index is made first, then the old one goes, in one paste.
create unique index if not exists clinic_day_requests_open on public.clinic_day_requests (cohort_id, user_id)
  where status = 'pending' or (status = 'approved' and kind = 'weekday');
drop index if exists public.clinic_day_requests_active;

-- -----------------------------------------------------------------------------
-- Row level security
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['clinic_opd_rounds', 'clinic_opd_round_prefs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_select', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_admin())', t || '_admin_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_super_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin())', t || '_super_write', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Students read their own answer (no student write policy: the server writes).
drop policy if exists "clinic_opd_round_prefs_own_select" on public.clinic_opd_round_prefs;
create policy "clinic_opd_round_prefs_own_select" on public.clinic_opd_round_prefs
  for select to authenticated using ((select auth.uid()) = user_id);
