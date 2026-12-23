-- Class numbers for "Spot the change" count only runs of the corrected task (one square comes back at the end).
-- Safe to run any time, any number of times. Changes no saved run. Needs 2026_12_06_lab_runs.sql first (already live).
-- Until it is run, runs from the older app version are mixed into that one class average. Nothing else is affected.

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
      -- Spot the change: only runs where one square comes back at test. The older version showed them all, which is a different task.
      and (p_exp <> 'change-detection' or r.summary -> 'measures' ->> 'probe' = '1')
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
