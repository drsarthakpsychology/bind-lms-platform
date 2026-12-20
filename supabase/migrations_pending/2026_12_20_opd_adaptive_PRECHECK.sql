-- 2026_12_20_opd_adaptive_PRECHECK.sql
-- Read only. Shows what the OPD planning update will find before you paste it. Changes nothing.
-- Paste it in the Supabase SQL editor and press Run. Every line is one check and its answer.
-- Safe to run any number of times, before or after 2026_12_20_opd_adaptive.sql.

with
t(name) as (values
  ('cohorts'), ('cohort_members'), ('clinic_opd_settings'), ('clinic_opd_prefs'), ('clinic_case_quotas'),
  ('clinic_case_extras'), ('clinic_opd_assignments'), ('clinic_case_logs'), ('clinic_opd_rounds'),
  ('clinic_opd_round_prefs'), ('clinic_teams'), ('clinic_team_members'), ('clinic_leave_requests'),
  ('clinic_sessions'), ('clinic_attendance'), ('_migrations_applied'),
  -- added by the update (missing before it is pasted)
  ('clinic_opd_start_rules'), ('clinic_opd_students'), ('clinic_opd_away'), ('clinic_opd_runs'),
  ('clinic_opd_events'), ('clinic_case_records'), ('clinic_case_papers'), ('clinic_opd_email_settings'),
  ('clinic_opd_email_sends'), ('staff_permissions')
),
today as (select (now() at time zone 'Asia/Kolkata')::date as d),
checks(n, k, v) as (
  -- 1. Which tables exist, and how many rows each has.
  select 10, 'table ' || t.name,
    case when to_regclass('public.' || t.name) is null then 'missing'
      else 'rows=' || (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from public.%I', t.name), false, true, '')))[1]::text
        || ' rls=' || (select relrowsecurity::text from pg_class where oid = to_regclass('public.' || t.name)) end
  from t
  -- 2. Columns the update adds to existing tables (present = the update already ran).
  union all
  select 20, 'column ' || x.tbl || '.' || x.col,
    case when exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name = x.tbl and c.column_name = x.col) then 'present' else 'missing' end
  from (values
    ('cohorts', 'completed_at'), ('clinic_opd_settings', 'engine_mode'), ('clinic_opd_settings', 'plan_version'),
    ('clinic_opd_settings', 'weekly_run_day'), ('clinic_opd_settings', 'last_applied_hash'),
    ('clinic_opd_assignments', 'origin'), ('clinic_opd_assignments', 'pinned'), ('clinic_opd_assignments', 'run_id'),
    ('clinic_case_logs', 'source'), ('clinic_case_logs', 'corrected_at')
  ) as x(tbl, col)
  -- 3. Cohorts and their OPD set-up.
  union all
  select 30, 'cohort ' || c.name,
    'status=' || c.status || ' test=' || coalesce(c.is_test::text, '-')
    || ' members=' || (select count(*) from public.cohort_members m where m.cohort_id = c.id)
    || ' opd_settings=' || case when exists (select 1 from public.clinic_opd_settings s where s.cohort_id = c.id) then 'yes' else 'no' end
    || ' quotas=' || (select count(*) from public.clinic_case_quotas q where q.cohort_id = c.id)
  from public.cohorts c
  -- 4. OPD days: published and draft, past and from today on.
  union all
  select 40, 'opd days ' || a.state || ' ' || case when a.date >= (select d from today) then 'from today' else 'past' end,
    count(*)::text || ' (with round=' || count(a.round_id) || ', with team=' || count(a.team_id) || ')'
  from public.clinic_opd_assignments a group by a.state, (a.date >= (select d from today))
  -- 5. Things that would break the update's rules if present.
  union all
  select 50, 'same student twice on one date (published)',
    (select count(*)::text from (select 1 from public.clinic_opd_assignments where state = 'published' group by cohort_id, user_id, date having count(*) > 1) d)
  union all
  select 51, 'published days on a Sunday',
    (select count(*)::text from public.clinic_opd_assignments where state = 'published' and extract(dow from date) = 0)
  union all
  select 52, 'case logs with cases > 0 (become case records)',
    (select count(*)::text || ' logs, ' || coalesce(sum(cases), 0)::text || ' cases' from public.clinic_case_logs where cases > 0)
  union all
  select 53, 'students in more than one cohort',
    (select count(*)::text from (select user_id from public.cohort_members group by user_id having count(*) > 1) d)
  union all
  select 54, 'opd prefs (time of day picked)',
    (select count(*)::text || ' (morning=' || count(*) filter (where batch = 'morning') || ', evening=' || count(*) filter (where batch = 'evening') || ')' from public.clinic_opd_prefs)
  -- 6. People who can see papers: roles today.
  union all
  select 60, 'role ' || coalesce(p.role, '(none)'), count(*)::text from public.profiles p group by p.role
  -- 7. Helper functions the update relies on.
  union all
  select 70, 'function ' || f.name,
    case when exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = f.name) then 'present' else 'missing' end
  from (values ('is_admin'), ('is_super_admin'), ('clinic_opd_apply'), ('has_staff_permission')) as f(name)
  -- 8. Policies on the OPD tables today.
  union all
  select 80, 'policy ' || tablename || '.' || policyname, cmd
  from pg_policies where schemaname = 'public' and (tablename like 'clinic_opd%' or tablename like 'clinic_case%' or tablename = 'staff_permissions')
  -- 9. Has the update already run?
  union all
  select 90, 'update recorded as run',
    case when to_regclass('public._migrations_applied') is null then 'no record table'
      else (xpath('/row/c/text()', query_to_xml($q$select count(*) as c from public._migrations_applied where name in ('2026_12_20_opd_adaptive.sql', '2026_12_20_opd_permissions.sql')$q$, false, true, '')))[1]::text || ' of 2' end
)
select k as "check", v as "answer" from checks order by n, k;
