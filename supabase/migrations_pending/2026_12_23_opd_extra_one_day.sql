-- One student can never get two OPD days on one date through extra days.
-- Replaces the two extra-day functions from 2026_12_22_opd_extras.sql (run that first).
--   * One lock per student and date, so two extras given at the same moment cannot both land,
--     and a day the student has in another batch counts too.
--   * A student with no OPD row is not doing OPD, so they are refused (not_active).
--   * Giving and taking back take their locks in the same order, so they never block each other for good.
-- Changes no rows. Safe to run twice.
begin;
set local lock_timeout = '5s';

create or replace function public.clinic_opd_allocate_extra(
  p_extra uuid,
  p_user uuid,
  p_date date,
  p_batch text,
  p_actor uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s record;
  v_cap integer;
  v_used integer;
  v_new_id uuid;
begin
  if p_extra is null or p_user is null or p_date is null or p_batch is null or p_batch not in ('morning', 'evening') then
    return jsonb_build_object('ok', false, 'status', 'bad_request');
  end if;

  -- One writer per student and date, then per extra (always in this order, as in
  -- clinic_opd_release_extra, so two writers never wait for each other).
  perform pg_advisory_xact_lock(hashtextextended('clinic_opd_day:' || p_user::text || ':' || p_date::text, 0));
  perform pg_advisory_xact_lock(hashtextextended('clinic_opd_extra:' || p_extra::text, 0));

  select e.cohort_id, e.status, c.completed_at
    into s
    from public.clinic_opd_extras e
    join public.cohorts c on c.id = e.cohort_id
   where e.id = p_extra
     for update of e;
  if not found then
    return jsonb_build_object('ok', false, 'status', 'not_found');
  end if;
  if s.status <> 'open' then
    return jsonb_build_object('ok', false, 'status', 'closed');
  end if;
  if s.completed_at is not null then
    return jsonb_build_object('ok', false, 'status', 'completed');
  end if;
  if p_date < (now() at time zone 'Asia/Kolkata')::date then
    return jsonb_build_object('ok', false, 'status', 'past');
  end if;
  if extract(dow from p_date) = 0 then
    return jsonb_build_object('ok', false, 'status', 'sunday');
  end if;
  if exists (
    select 1 from public.clinic_opd_settings o
    where o.cohort_id = s.cohort_id and p_date = any (o.holidays)
  ) then
    return jsonb_build_object('ok', false, 'status', 'holiday');
  end if;
  if not exists (select 1 from public.cohort_members m where m.cohort_id = s.cohort_id and m.user_id = p_user) then
    return jsonb_build_object('ok', false, 'status', 'not_member');
  end if;
  -- No OPD row means they are not doing OPD.
  if not exists (
    select 1 from public.clinic_opd_students st
    where st.cohort_id = s.cohort_id and st.user_id = p_user and st.status = 'active'
  ) then
    return jsonb_build_object('ok', false, 'status', 'not_active');
  end if;
  if exists (
    select 1 from public.clinic_opd_away a
    where a.cohort_id = s.cohort_id and a.user_id = p_user and a.date = p_date
  ) then
    return jsonb_build_object('ok', false, 'status', 'away');
  end if;

  select capacity into v_cap
    from public.clinic_opd_extra_slots sl
   where sl.extra_id = p_extra and sl.date = p_date and sl.batch = p_batch;
  if not found then
    return jsonb_build_object('ok', false, 'status', 'no_slot');
  end if;

  select count(*) into v_used
    from public.clinic_opd_assignments a
   where a.extra_id = p_extra and a.date = p_date and a.batch = p_batch and a.state = 'published';
  if v_used >= v_cap then
    return jsonb_build_object('ok', false, 'status', 'full');
  end if;

  -- Conflict: the student already has a published day (regular or extra) that date, in any batch.
  if exists (
    select 1 from public.clinic_opd_assignments a
    where a.user_id = p_user and a.date = p_date and a.state = 'published'
  ) then
    return jsonb_build_object('ok', false, 'status', 'conflict');
  end if;

  begin
    insert into public.clinic_opd_assignments (cohort_id, user_id, date, batch, state, source, origin, pinned, kind, extra_id, published_at, created_by)
    values (s.cohort_id, p_user, p_date, p_batch, 'published', 'new', 'admin', true, 'extra', p_extra, now(), p_actor)
    returning id into v_new_id;
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'status', 'conflict');
  end;

  insert into public.clinic_opd_extra_interests (extra_id, user_id, cohort_id, status, decided_by, decided_at, created_at)
  values (p_extra, p_user, s.cohort_id, 'accepted', p_actor, now(), now())
  on conflict (extra_id, user_id) do update
    set status = 'accepted', decided_by = p_actor, decided_at = now();

  insert into public.clinic_opd_events (cohort_id, user_id, entity, entity_id, assignment_id, action, actor, facts, created_at)
  values (s.cohort_id, p_user, 'assignment', v_new_id, v_new_id, 'extra_added', p_actor,
          jsonb_build_object('extraId', p_extra, 'date', p_date, 'batch', p_batch), now());

  return jsonb_build_object('ok', true, 'status', 'allocated', 'assignmentId', v_new_id);
end;
$$;

revoke all on function public.clinic_opd_allocate_extra(uuid, uuid, date, text, uuid) from public;
revoke all on function public.clinic_opd_allocate_extra(uuid, uuid, date, text, uuid) from anon;
revoke all on function public.clinic_opd_allocate_extra(uuid, uuid, date, text, uuid) from authenticated;
grant execute on function public.clinic_opd_allocate_extra(uuid, uuid, date, text, uuid) to service_role;

create or replace function public.clinic_opd_release_extra(
  p_assignment uuid,
  p_actor uuid default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  a record;
begin
  if p_assignment is null then
    return jsonb_build_object('ok', false, 'status', 'bad_request');
  end if;

  -- Locks first (same order as clinic_opd_allocate_extra), the row after them.
  select id, user_id, date, extra_id into a from public.clinic_opd_assignments where id = p_assignment;
  if not found then
    return jsonb_build_object('ok', false, 'status', 'not_found');
  end if;
  perform pg_advisory_xact_lock(hashtextextended('clinic_opd_day:' || a.user_id::text || ':' || a.date::text, 0));
  if a.extra_id is not null then
    perform pg_advisory_xact_lock(hashtextextended('clinic_opd_extra:' || a.extra_id::text, 0));
  end if;

  select id, cohort_id, user_id, date, batch, extra_id, kind, state
    into a
    from public.clinic_opd_assignments
   where id = p_assignment
     for update;
  if not found then
    return jsonb_build_object('ok', false, 'status', 'not_found');
  end if;
  if a.kind <> 'extra' or a.extra_id is null then
    return jsonb_build_object('ok', false, 'status', 'not_extra');
  end if;
  if a.state <> 'published' then
    return jsonb_build_object('ok', false, 'status', 'not_published');
  end if;

  if exists (select 1 from public.clinic_case_logs l where l.assignment_id = a.id) then
    return jsonb_build_object('ok', false, 'status', 'logged');
  end if;
  if exists (
    select 1 from public.clinic_case_records r
    where r.assignment_id = a.id and r.completion <> 'void'
  ) then
    return jsonb_build_object('ok', false, 'status', 'has_cases');
  end if;
  if exists (
    select 1 from public.clinic_attendance t
    join public.clinic_sessions cs on cs.id = t.session_id
    where t.user_id = a.user_id and t.in_at is not null and cs.date = a.date
      and cs.kind = 'opd_' || a.batch and a.cohort_id = any (cs.cohort_ids)
  ) then
    return jsonb_build_object('ok', false, 'status', 'attended');
  end if;

  delete from public.clinic_opd_assignments where id = a.id;

  update public.clinic_opd_extra_interests
     set status = 'withdrawn', decided_by = p_actor, decided_at = now()
   where extra_id = a.extra_id and user_id = a.user_id and status = 'accepted';

  insert into public.clinic_opd_events (cohort_id, user_id, entity, entity_id, assignment_id, action, actor, facts, created_at)
  values (a.cohort_id, a.user_id, 'assignment', a.id, a.id, 'extra_removed', p_actor,
          jsonb_build_object('extraId', a.extra_id, 'date', a.date, 'batch', a.batch), now());

  return jsonb_build_object('ok', true, 'status', 'released');
end;
$$;

revoke all on function public.clinic_opd_release_extra(uuid, uuid) from public;
revoke all on function public.clinic_opd_release_extra(uuid, uuid) from anon;
revoke all on function public.clinic_opd_release_extra(uuid, uuid) from authenticated;
grant execute on function public.clinic_opd_release_extra(uuid, uuid) to service_role;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_23_opd_extra_one_day.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_23_opd_extra_one_day.sql');
  end if;
end $$;

commit;
