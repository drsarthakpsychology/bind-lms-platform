-- =============================================================================
-- Points, the leaderboard, hidden names and the study reminder (23 Dec 2026).
--
-- Safe to run more than once. Nothing is dropped and no saved answer changes.
-- Before this runs the app still works: points are worked out from the saved
-- records on each refresh, names cannot be hidden yet, and the study reminder
-- stays the one the phone makes itself.
-- Run after 2026_11_leagues.sql, 2026_11_answer_history.sql,
-- 2026_11_15_app_devices.sql and 2026_11_22_reminders.sql.
-- =============================================================================

-- 1. Weekly totals, kept: one row a student a week (week is its Monday, India time).
--    The server recalculates this week and last week; older weeks stay as they are.
create table if not exists public.weekly_points (
  week date not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  questions smallint not null default 0 check (questions between 0 and 100),
  days smallint not null default 0 check (days between 0 and 100),
  cases smallint not null default 0 check (cases between 0 and 100),
  attendance smallint not null default 0 check (attendance between 0 and 100),
  total smallint not null default 0 check (total between 0 and 400),
  -- Which days had real work: bit 0 is Monday, bit 6 is Sunday (the days in a row read these).
  day_mask smallint not null default 0 check (day_mask between 0 and 127),
  updated_at timestamptz not null default now(),
  primary key (week, user_id)
);
create index if not exists weekly_points_user_idx on public.weekly_points (user_id, week desc);
alter table public.weekly_points enable row level security;
drop policy if exists "weekly_points_own_select" on public.weekly_points;
create policy "weekly_points_own_select" on public.weekly_points
  for select to authenticated using ((select auth.uid()) = user_id or (select public.is_admin()));
revoke all on public.weekly_points from anon;
revoke all on public.weekly_points from authenticated;
grant select on public.weekly_points to authenticated;

-- 2. "Show my name on the leaderboard" (no row = shown). Written by the server only.
create table if not exists public.leaderboard_prefs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  hide_name boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.leaderboard_prefs enable row level security;
revoke all on public.leaderboard_prefs from anon;
revoke all on public.leaderboard_prefs from authenticated;

-- 3. The first answer to each question is remembered, so points count it once
--    and in the right week, however often it is answered again.
alter table public.answer_history add column if not exists first_at timestamptz;
alter table public.answer_history add column if not exists first_ok boolean;
create or replace function public.keep_first_answer()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if OLD.last_correct is not null or OLD.first_at is not null then
      NEW.first_at := OLD.first_at;
      NEW.first_ok := OLD.first_ok;
      return NEW;
    end if;
  end if;
  if NEW.last_correct is not null then
    NEW.first_at := coalesce(NEW.last_seen_at, now());
    NEW.first_ok := NEW.last_correct;
  end if;
  return NEW;
end $$;

alter table public.prep_answers add column if not exists first_at timestamptz;
alter table public.prep_answers add column if not exists first_ok boolean;
create or replace function public.keep_first_prep_answer()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if coalesce(OLD.right_n, 0) + coalesce(OLD.wrong_n, 0) > 0 or OLD.first_at is not null then
      NEW.first_at := OLD.first_at;
      NEW.first_ok := OLD.first_ok;
      return NEW;
    end if;
  end if;
  if coalesce(NEW.right_n, 0) + coalesce(NEW.wrong_n, 0) > 0 then
    NEW.first_at := coalesce(NEW.last_at, now());
    NEW.first_ok := coalesce(NEW.right_n, 0) > 0 and coalesce(NEW.wrong_n, 0) = 0;
  end if;
  return NEW;
end $$;

-- What is known already: a question answered only once. Filled in before the
-- triggers exist (they would put the empty value back).
drop trigger if exists keep_first_answer on public.answer_history;
update public.answer_history set first_at = last_seen_at, first_ok = last_correct
  where first_at is null and last_correct is not null and seen_count = 1;
create trigger keep_first_answer before insert or update on public.answer_history
  for each row execute function public.keep_first_answer();

drop trigger if exists keep_first_prep_answer on public.prep_answers;
update public.prep_answers set first_at = last_at, first_ok = (right_n = 1)
  where first_at is null and coalesce(right_n, 0) + coalesce(wrong_n, 0) = 1;
create trigger keep_first_prep_answer before insert or update on public.prep_answers
  for each row execute function public.keep_first_prep_answer();

-- The refresh reads the last two weeks only.
create index if not exists answer_history_seen_idx on public.answer_history (last_seen_at);
create index if not exists prep_answers_last_idx on public.prep_answers (last_at);

-- 4. The study reminder can come from the server (it knows what was done on any
--    device). false: the phone makes it itself, as older apps do.
alter table public.app_notification_prefs add column if not exists study_from_server boolean not null default false;
alter table public.app_reminder_log drop constraint if exists app_reminder_log_kind_check;
alter table public.app_reminder_log add constraint app_reminder_log_kind_check
  check (kind in ('opd_day', 'session_soon', 'scan_out', 'case_log', 'leave_low', 'study'));

-- 5. The weekly leagues are gone, so their seven badges (nobody has earned one)
--    can no longer be won: they are switched off, not deleted.
update public.achievements a set enabled = false
  where a.slug in ('ms-league-up', 'ms-league-circuit', 'ms-league-cortex', 'ms-league-mind', 'ms-climb-5', 'ms-climb-15', 'ms-rare-mind-20')
    and a.enabled
    and not exists (select 1 from public.credentials c where c.achievement_id = a.id);
