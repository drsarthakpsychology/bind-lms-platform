-- The OPD day (reached, left, running late, when did you leave), leaving a class with one tap, and the switch "OPD present needs accepted papers" (starts off).
-- Paste it outside class hours. If it stops with "lock timeout", wait a minute and paste it again.
-- Safe to run more than once. Changes no existing row. The app and the website work before and after it.
begin;
set local lock_timeout = '5s';

-- 1. What a student tapped on an OPD day: information only, never attendance. One row per student and day.
--    *_at: the moment of the tap. *_got: when it reached the server (a phone without internet sends it later).
create table if not exists public.clinic_day_taps (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  reached_at timestamptz,
  reached_got timestamptz,
  left_at timestamptz,
  left_got timestamptz,
  -- True: said in the evening ("When did you leave?"), not tapped on the way out.
  left_later boolean not null default false,
  not_there boolean not null default false,
  late_minutes smallint check (late_minutes in (10, 20, 30)),
  late_until timestamptz,
  late_at timestamptz,
  late_got timestamptz,
  -- The taps already handled, so one sent twice counts once.
  keys text[] not null default '{}' check (cardinality(keys) <= 60),
  rev integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (cohort_id, user_id, day),
  constraint clinic_day_taps_not_there check (not not_there or (reached_at is null and left_at is null))
);
create index if not exists clinic_day_taps_day on public.clinic_day_taps (cohort_id, day);
create index if not exists clinic_day_taps_user on public.clinic_day_taps (user_id);

-- 2. Leaving a class or discussion with one tap: the reason, and what the admin decided. The leaving time itself stays on clinic_attendance.
create table if not exists public.clinic_session_leaves (
  session_id uuid not null references public.clinic_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  left_at timestamptz not null,
  got_at timestamptz not null,
  early boolean not null default false,
  reason text check (char_length(reason) <= 200),
  attempt_id text check (char_length(attempt_id) between 8 and 64),
  decision text check (decision in ('fine', 'left_early', 'absent')),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (session_id, user_id)
);
create index if not exists clinic_session_leaves_user on public.clinic_session_leaves (user_id);

-- Only the server reads and writes these tables: row level security is on with no policies.
alter table public.clinic_day_taps enable row level security;
revoke all on public.clinic_day_taps from anon;
revoke all on public.clinic_day_taps from authenticated;
alter table public.clinic_session_leaves enable row level security;
revoke all on public.clinic_session_leaves from anon;
revoke all on public.clinic_session_leaves from authenticated;

-- 3. A leaving time may also come from the Leave button ("tap"), next to a scan and a mark by hand.
alter table public.clinic_attendance drop constraint if exists clinic_attendance_out_method_check;
alter table public.clinic_attendance add constraint clinic_attendance_out_method_check
  check (out_method is null or out_method in ('qr', 'code', 'manual', 'tap'));

-- 4. The switch, for each batch: OPD present only with accepted papers or 0 cases chosen. Off until the admin turns it on.
alter table public.clinic_opd_settings add column if not exists opd_papers_first boolean not null default false;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_26_day_life.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_26_day_life.sql');
  end if;
end $$;

commit;
