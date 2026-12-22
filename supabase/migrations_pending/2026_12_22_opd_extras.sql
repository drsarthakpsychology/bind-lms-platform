-- 2026_12_22_opd_extras.sql
-- OPD "extra/voluntary days": the admin offers extra exposure slots, students say they are
-- interested, and the admin alone writes the actual day. Only adds. Safe to run twice.
--
-- Extra days are ADDITIONAL exposure, never part of a student's required case total (the
-- planner leaves them out of everyone's need and surplus). Cancelling an extra day never
-- erases a case log, a case record or an attendance mark. Each student has a switch
-- (extra_cases_count) for whether their extra-day cases still count toward the required
-- total or stay separate.
--
-- What it adds:
--   1. clinic_opd_extras:           one offered opportunity per cohort (draft, open, closed).
--   2. clinic_opd_extra_slots:      its date + time of day + capacity (1..200).
--   3. clinic_opd_extra_interests:  each student's interest (interested, accepted, declined,
--                                   withdrawn). The admin alone writes accepted and the day.
--   4. clinic_opd_assignments:      `kind` (regular | extra) and `extra_id`; extra days are
--                                   written published, origin admin, pinned, kind extra.
--   5. clinic_opd_students:         extra_cases_count (default true) per student.
--   6. clinic_opd_allocate_extra / clinic_opd_release_extra: the only writers for extra
--                                   days, atomic under one lock per extra.
--
-- Row security: on for every new table, service role only (the server does every read and
-- write; nobody signed in reads or writes these tables directly).
-- Undo: none needed. Deleting this feature only removes the two functions.
begin;
-- Fail fast instead of making page reads queue behind this paste.
set local lock_timeout = '5s';

-- -----------------------------------------------------------------------------
-- 1. Extra opportunities.
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_extras (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  note text check (note is null or char_length(note) <= 500),
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  closed_at timestamptz,
  closed_by uuid references auth.users (id) on delete set null
);
create index if not exists clinic_opd_extras_cohort on public.clinic_opd_extras (cohort_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 2. Its slots (date + morning or evening + capacity).
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_extra_slots (
  extra_id uuid not null references public.clinic_opd_extras (id) on delete cascade,
  date date not null,
  batch text not null check (batch in ('morning', 'evening')),
  capacity integer not null check (capacity between 1 and 200),
  primary key (extra_id, date, batch)
);

-- -----------------------------------------------------------------------------
-- 3. Each student's interest. Only the admin writes accepted (and the actual day).
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_opd_extra_interests (
  extra_id uuid not null references public.clinic_opd_extras (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  status text not null default 'interested' check (status in ('interested', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now(),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  primary key (extra_id, user_id)
);
create index if not exists clinic_opd_extra_interests_extra on public.clinic_opd_extra_interests (extra_id, status);
create index if not exists clinic_opd_extra_interests_user on public.clinic_opd_extra_interests (cohort_id, user_id);

-- -----------------------------------------------------------------------------
-- 4. Extra days on the assignments table.
-- -----------------------------------------------------------------------------
alter table public.clinic_opd_assignments add column if not exists kind text not null default 'regular' check (kind in ('regular', 'extra'));
alter table public.clinic_opd_assignments add column if not exists extra_id uuid references public.clinic_opd_extras (id) on delete set null;
-- At most one allocation of an extra for a student on one date and time of day.
create unique index if not exists clinic_opd_assignments_extra on public.clinic_opd_assignments (extra_id, user_id, date, batch) where extra_id is not null;

-- -----------------------------------------------------------------------------
-- 5. Per-student: do extra-day cases count toward the required total?
--    true (default): count together. false: stay separate.
-- -----------------------------------------------------------------------------
alter table public.clinic_opd_students add column if not exists extra_cases_count boolean not null default true;

-- -----------------------------------------------------------------------------
-- 6. clinic_opd_allocate_extra: the one safe write of an extra day.
--
--   Refuses (writes nothing): bad_request, not_found, closed (the extra is draft or closed),
--   completed (the cohort ended), past, sunday, holiday, not_member, not_active, away,
--   no_slot (that date + time of day is not offered), full (capacity reached), conflict (any
--   published day that date). On success: writes the day (published, admin, pinned, extra),
--   upserts the interest to accepted, and writes a clinic_opd_events row (action extra_added).
-- -----------------------------------------------------------------------------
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

  -- One writer per extra at a time (released at the end of the transaction).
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
  if exists (
    select 1 from public.clinic_opd_students st
    where st.cohort_id = s.cohort_id and st.user_id = p_user and st.status <> 'active'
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

  -- Conflict: the student already has any published day (regular or extra) that date.
  if exists (
    select 1 from public.clinic_opd_assignments a
    where a.cohort_id = s.cohort_id and a.user_id = p_user and a.date = p_date and a.state = 'published'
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

-- -----------------------------------------------------------------------------
-- 7. clinic_opd_release_extra: take an extra day back.
--
--   Only an extra day with no case log, no counted case record and no scan-in can be
--   deleted; otherwise it refuses (logged / has_cases / attended) and the student's
--   record stays whole. On success: deletes the day, marks the interest withdrawn,
--   and writes a clinic_opd_events row (action extra_removed).
-- -----------------------------------------------------------------------------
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

  perform pg_advisory_xact_lock(hashtextextended('clinic_opd_extra:' || a.extra_id::text, 0));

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

-- -----------------------------------------------------------------------------
-- 8. Row security: service role only for the three new tables.
-- -----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['clinic_opd_extras', 'clinic_opd_extra_slots', 'clinic_opd_extra_interests'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke all on public.%I from authenticated', t);
  end loop;
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_22_opd_extras.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_22_opd_extras.sql');
  end if;
end $$;

commit;
