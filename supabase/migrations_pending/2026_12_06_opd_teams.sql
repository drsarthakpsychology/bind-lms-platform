-- OPD by teams: morning and evening times per cohort, teams of 5 to 7 students
-- with a lead, and students' requests for a fixed weekday (owner approves).
--
-- Additive and idempotent: safe to run once or twice. Nothing existing is
-- changed except one new column on clinic_opd_settings. Row level security as
-- on the other clinic tables:
--   * any admin reads everything, only the Super Admin writes through RLS;
--   * a student reads their own team, its members, and their own requests;
-- The server writes with the service role after its own checks
-- (src/lib/clinic/teams.ts, src/lib/clinic/day-requests.ts).

-- 1. The clock times of each time of day, per cohort.
alter table public.clinic_opd_settings
  add column if not exists batch_times jsonb not null
  default '{"morning": {"start": "11:00", "end": "14:00"}, "evening": {"start": "17:00", "end": "20:00"}}'::jsonb;

-- 2. Teams. One time of day each; the name comes from a fixed list and is never
-- reused in a cohort. `position` is the order teams were made (the rotation order).
create table if not exists public.clinic_teams (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  batch text not null check (batch in ('morning', 'evening')),
  name text not null check (char_length(name) between 1 and 60),
  position integer not null default 0,
  lead_id uuid references auth.users (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (cohort_id, name)
);
create index if not exists clinic_teams_cohort on public.clinic_teams (cohort_id, batch, position);

-- 3. Team members: a student is in at most one team per cohort.
create table if not exists public.clinic_team_members (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  team_id uuid not null references public.clinic_teams (id) on delete cascade,
  added_by uuid references auth.users (id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (cohort_id, user_id)
);
create index if not exists clinic_team_members_team on public.clinic_team_members (team_id);

-- 4. Fixed weekday requests ("I can only come on Tuesdays"). One waiting or
-- approved request per student per cohort.
create table if not exists public.clinic_day_requests (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  weekday integer not null check (weekday between 0 and 6),
  reason text check (reason is null or char_length(reason) <= 300),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'withdrawn')),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_note text check (decision_note is null or char_length(decision_note) <= 200),
  created_at timestamptz not null default now()
);
create unique index if not exists clinic_day_requests_active on public.clinic_day_requests (cohort_id, user_id) where status in ('pending', 'approved');
create index if not exists clinic_day_requests_cohort on public.clinic_day_requests (cohort_id, status, created_at);

-- -----------------------------------------------------------------------------
-- Row level security
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['clinic_teams', 'clinic_team_members', 'clinic_day_requests'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_select', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_admin())', t || '_admin_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_super_write', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin())', t || '_super_write', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Students read their own requests.
drop policy if exists "clinic_day_requests_own_select" on public.clinic_day_requests;
create policy "clinic_day_requests_own_select" on public.clinic_day_requests
  for select to authenticated using ((select auth.uid()) = user_id);

-- Students read their own membership row and the rows of their own team.
-- (A security definer helper, so the policy does not read its own table under RLS.)
create or replace function public.clinic_my_team_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select team_id from public.clinic_team_members where user_id = (select auth.uid())
$$;
revoke all on function public.clinic_my_team_ids() from public, anon;
grant execute on function public.clinic_my_team_ids() to authenticated;

drop policy if exists "clinic_team_members_own_team_select" on public.clinic_team_members;
create policy "clinic_team_members_own_team_select" on public.clinic_team_members
  for select to authenticated using (team_id in (select public.clinic_my_team_ids()));

drop policy if exists "clinic_teams_own_select" on public.clinic_teams;
create policy "clinic_teams_own_select" on public.clinic_teams
  for select to authenticated using (id in (select public.clinic_my_team_ids()));
