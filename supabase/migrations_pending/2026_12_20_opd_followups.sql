-- 2026_12_20_opd_followups.sql
-- OPD follow ups: students can mark a stretch of OPD days away (a week, a month) in one go; up to 31 days is used at once, longer waits for the admin's approval. Also the moment reminder emails were switched on. Safe to run twice.
--
-- Paste AFTER 2026_12_20_opd_adaptive.sql (and 2026_12_20_opd_papers_extra.sql), outside class hours.
-- If it stops with "lock timeout", wait a minute and paste it again. Before it is pasted the website
-- and app keep working: a stretch of up to 31 days is saved as single dates away, longer stretches
-- answer that they need this update, and reminder emails use the last save time as the switch on time.
-- Undo: supabase/migrations_undo/2026_12_20_opd_followups_UNDO.sql
begin;
set local lock_timeout = '5s';

-- 1. Reminder emails: when they were last switched on. A period that fell due before that moment is
--    never sent (the earlier papers_extra line for this was added after that file was pasted).
do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    alter table public.clinic_opd_email_settings add column if not exists enabled_at timestamptz;
  end if;
end $$;

-- 2. Stretches of OPD days away. approved: the planner keeps the student off every date in it.
--    pending: asked for by the student (longer than 31 days), not used until an admin approves.
--    declined: kept for the history, not used. removed: taken away, never shown, kept for Undo.
create table if not exists public.clinic_opd_away_ranges (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  from_date date not null,
  to_date date not null,
  status text not null default 'approved',
  reason text check (reason is null or char_length(reason) <= 300),
  created_by uuid references auth.users (id) on delete set null,
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clinic_opd_away_ranges_order check (to_date >= from_date),
  constraint clinic_opd_away_ranges_length check (to_date - from_date < 366)
);
-- removed: taken away by the student or an admin; kept so an Undo puts back the same stretch with the same maker.
alter table public.clinic_opd_away_ranges drop constraint if exists clinic_opd_away_ranges_status_check;
alter table public.clinic_opd_away_ranges add constraint clinic_opd_away_ranges_status_check check (status in ('approved', 'pending', 'declined', 'removed'));
create index if not exists clinic_opd_away_ranges_student on public.clinic_opd_away_ranges (cohort_id, user_id, from_date);
create index if not exists clinic_opd_away_ranges_pending on public.clinic_opd_away_ranges (cohort_id) where status = 'pending';

-- Row level security: the student reads their own, admins read all; nobody signed in writes (the server does).
alter table public.clinic_opd_away_ranges enable row level security;
revoke all on public.clinic_opd_away_ranges from anon;
revoke all on public.clinic_opd_away_ranges from authenticated;
grant select on public.clinic_opd_away_ranges to authenticated;
drop policy if exists clinic_opd_away_ranges_own_select on public.clinic_opd_away_ranges;
create policy clinic_opd_away_ranges_own_select on public.clinic_opd_away_ranges for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists clinic_opd_away_ranges_admin_select on public.clinic_opd_away_ranges;
create policy clinic_opd_away_ranges_admin_select on public.clinic_opd_away_ranges for select to authenticated
  using ((select public.is_admin()));

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_opd_followups.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_opd_followups.sql');
  end if;
end $$;

commit;
