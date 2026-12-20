-- 2026_12_20_opd_marks_and_notices.sql
-- OPD planning: "needs re-planning" marks added in one step (none lost when two come at once), the time of the first mark (so a burst of marks still plans within 10 minutes), and the 2-notices-a-day limit kept even when two sends happen at once. Only adds. Safe to run twice.
--
-- Paste AFTER 2026_12_20_opd_adaptive.sql, outside class hours. If it stops with "lock timeout",
-- wait a minute and paste it again. The website and app keep working without it (marks and
-- notices then work as before, a little less strictly).
-- Undo: supabase/migrations_undo/2026_12_20_opd_marks_and_notices_UNDO.sql
begin;
set local lock_timeout = '5s';

-- When the first of the marks still waiting was made (dirty_at is the newest one).
alter table public.clinic_opd_settings add column if not exists dirty_since timestamptz;

-- Mark a cohort for re-planning, adding the reason, in one statement. Does nothing while the
-- planner is off. dirty_since keeps the first waiting mark (a mark left from before the last run
-- does not count). Returns true when the cohort was marked.
create or replace function public.clinic_opd_mark_dirty(p_cohort uuid, p_reason text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with u as (
    update public.clinic_opd_settings o
       set dirty_since = case
             when o.dirty_at is null then now()
             when o.dirty_since is null or o.dirty_since < coalesce(o.last_run_at, '-infinity'::timestamptz) then o.dirty_at
             else o.dirty_since end,
           dirty_at = now(),
           dirty_reasons = (array(select distinct r from unnest(o.dirty_reasons || array[left(coalesce(p_reason, 'change'), 60)]) r order by r))[1:50]
     where o.cohort_id = p_cohort and o.engine_mode <> 'off'
    returning 1
  )
  select exists (select 1 from u);
$$;
revoke all on function public.clinic_opd_mark_dirty(uuid, text) from public;
revoke all on function public.clinic_opd_mark_dirty(uuid, text) from anon;
revoke all on function public.clinic_opd_mark_dirty(uuid, text) from authenticated;
grant execute on function public.clinic_opd_mark_dirty(uuid, text) to service_role;

-- Claim a student's schedule changes for one notice, under a per-student lock, only while they
-- have had fewer than p_max notices since p_day_start. Returns the history rows claimed (none
-- when the limit is reached or another send already took them).
create or replace function public.clinic_opd_claim_notice(p_cohort uuid, p_user uuid, p_ids uuid[], p_day_start timestamptz, p_max integer, p_key text)
returns uuid[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sent integer;
  v_ids uuid[];
begin
  perform pg_advisory_xact_lock(hashtextextended('clinic_opd_notice:' || p_cohort::text || ':' || p_user::text, 0));
  select count(distinct e.notification_key) into v_sent
    from public.clinic_opd_events e
   where e.cohort_id = p_cohort and e.user_id = p_user and e.notified_at >= p_day_start and e.notification_key is not null;
  if v_sent >= p_max then
    return '{}';
  end if;
  with c as (
    update public.clinic_opd_events e
       set notified_at = now(), notification_key = left(p_key, 200), channels = array['in_app', 'push']
     where e.id = any (p_ids) and e.cohort_id = p_cohort and e.user_id = p_user and e.notified_at is null
    returning e.id
  )
  select coalesce(array_agg(id), '{}') into v_ids from c;
  return v_ids;
end;
$$;
revoke all on function public.clinic_opd_claim_notice(uuid, uuid, uuid[], timestamptz, integer, text) from public;
revoke all on function public.clinic_opd_claim_notice(uuid, uuid, uuid[], timestamptz, integer, text) from anon;
revoke all on function public.clinic_opd_claim_notice(uuid, uuid, uuid[], timestamptz, integer, text) from authenticated;
grant execute on function public.clinic_opd_claim_notice(uuid, uuid, uuid[], timestamptz, integer, text) to service_role;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_opd_marks_and_notices.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_opd_marks_and_notices.sql');
  end if;
end $$;

commit;
