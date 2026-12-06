-- Lab practicals: keeps each student's practical run (their trials and summary) and gives the class totals, never single students.
-- =============================================================================
-- Used by src/lib/lab/runs-server.ts (the website's Lab practicals).
--
-- Safe to run any time, any number of times. Until this runs, the Lab still
-- works: a run's headline numbers stay in the student's saved progress and the
-- Class data stage shows a sample class that is labelled as one.
--
-- Privacy:
--  * Students can read only their own rows and cannot write to this table at
--    all. Every write goes through the website's server, which checks the run
--    and works its summary out again from the trials.
--  * Class data comes only from lab_class_totals(), which returns totals
--    (count, mean, spread, quartiles), each rounded to a coarse step, and
--    returns nothing at all when fewer than 10 students have a timed run.
--  * Only timed runs with enough clean trials count. Untimed runs and sample
--    data sets are stored for the student but never enter class totals.
--  * Only each student's own difference score is compared (for example clash
--    minus match), never raw reaction times, because devices time differently.
-- =============================================================================

create table if not exists public.lab_runs (
  -- Made in the browser, so saving the same run twice updates one row.
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  exp_id text not null check (exp_id ~ '^[a-z0-9-]{1,40}$'),
  -- The student's cohort when the run was saved (null when in none). No foreign
  -- key on purpose, so this file does not depend on the cohorts migration.
  cohort_id uuid,
  device text not null default 'desktop' check (device in ('phone', 'tablet', 'desktop')),
  input_type text not null default 'none' check (input_type in ('touch', 'mouse', 'pen', 'keyboard', 'mixed', 'none')),
  mode text not null default 'timed' check (mode in ('timed', 'untimed', 'sample')),
  variant text check (variant is null or char_length(variant) <= 40),
  -- One small object per trial. Capped so a broken or hostile client cannot fill the table.
  trials jsonb not null default '[]'::jsonb check (jsonb_typeof(trials) = 'array' and pg_column_size(trials) <= 32768),
  -- Means per condition, the difference score ("diff"), "usable", and later the stage scores and report.
  summary jsonb not null default '{}'::jsonb check (jsonb_typeof(summary) = 'object' and pg_column_size(summary) <= 24576),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lab_runs_user_exp_idx on public.lab_runs (user_id, exp_id, created_at desc);
create index if not exists lab_runs_class_idx on public.lab_runs (exp_id, cohort_id, user_id, created_at desc) where mode = 'timed';

alter table public.lab_runs enable row level security;

drop policy if exists "lab_runs_own_select" on public.lab_runs;
create policy "lab_runs_own_select" on public.lab_runs
  for select to authenticated using ((select auth.uid()) = user_id);

-- No insert, update or delete for students: the server writes with the service
-- role. The drops below remove the policies an earlier copy of this file made.
drop policy if exists "lab_runs_own_insert" on public.lab_runs;
drop policy if exists "lab_runs_own_update" on public.lab_runs;

revoke all on public.lab_runs from authenticated, anon;
grant select on public.lab_runs to authenticated;

-- Class totals for one practical. Totals only, and only with 10 or more students.
-- With very few students, a mean, a spread and three quartiles together could
-- give back each student's score. So the minimum is 10, and the mean, spread
-- and quartiles are rounded to a coarse step for each measure (5 ms, 5 ms per
-- bit, 5 points, 0.1 of d prime, 0.5 of a percent) and the share to 5%.
-- p_cohort null means every student. A signed-in caller may ask only about a
-- cohort they belong to (admins: any). The website calls this from the server.
create or replace function public.lab_class_totals(p_exp text, p_cohort uuid default null)
returns table (n integer, mean numeric, sd numeric, p25 numeric, median numeric, p75 numeric, share_above integer)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  caller uuid := auth.uid();
  step numeric := case p_exp when 'signal-detection' then 0.1 when 'muller-lyer' then 0.5 else 5 end;
begin
  if caller is not null and p_cohort is not null and not public.is_admin() then
    if not exists (select 1 from public.cohort_members m where m.user_id = caller and m.cohort_id = p_cohort) then
      return;
    end if;
  end if;

  return query
  with latest as (
    -- One row per student: their most recent timed, usable run.
    select distinct on (r.user_id) (r.summary ->> 'diff')::numeric as diff
    from public.lab_runs r
    where r.exp_id = p_exp
      and r.mode = 'timed'
      and r.summary ->> 'usable' = 'true'
      and r.summary ->> 'diff' ~ '^-?[0-9]{1,7}(\.[0-9]{1,6})?$'
      and (p_cohort is null or r.cohort_id = p_cohort)
    order by r.user_id, r.created_at desc
  )
  select
    count(*)::integer,
    round(avg(l.diff) / step) * step,
    round(coalesce(stddev_samp(l.diff), 0) / step) * step,
    round((percentile_cont(0.25) within group (order by l.diff))::numeric / step) * step,
    round((percentile_cont(0.5) within group (order by l.diff))::numeric / step) * step,
    round((percentile_cont(0.75) within group (order by l.diff))::numeric / step) * step,
    (round(20.0 * count(*) filter (where l.diff > 0) / count(*)) * 5)::integer
  from latest l
  having count(*) >= 10;
end;
$$;

revoke all on function public.lab_class_totals(text, uuid) from public, anon;
grant execute on function public.lab_class_totals(text, uuid) to authenticated, service_role;
