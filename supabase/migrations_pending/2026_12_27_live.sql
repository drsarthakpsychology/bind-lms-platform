-- The app changes at once on every phone, messages for tomorrow at 9, "I have read it", kinds of sessions, joining online, and the new points beside the old ones (switched off).
-- Paste these first: 2026_12_23_points.sql, 2026_12_26_day_life.sql, 2026_12_26_server_day.sql.
-- Safe to run more than once. Changes no existing row. The app and the website work before and after it.
-- Paste it outside class hours. If it stops with "lock timeout", wait a minute and paste it again.
-- Stop only the "at once" numbers later:  select public.live_off();   (on again: select public.live_on();)
begin;
set local lock_timeout = '5s';

-- =============================================================================
-- 1. One small number that moves with every change
--    Scopes:  u:<student>   what is this student's own
--             c:<batch>     what everybody in the batch sees (sessions, notes, OPD settings)
--             a:<batch>     what the admin sees of the batch
--             a0            what the admin sees that belongs to no batch
--             a             everything the admin sees
--             all           what everybody sees (parts switched on or off)
--    Not logged on disk twice (unlogged): after a crash the numbers start again,
--    which phones simply read as "changed".
-- =============================================================================
create unlogged table if not exists public.live_marks (
  scope text not null check (char_length(scope) <= 60),
  part integer not null default 0,
  n bigint not null default 1,
  primary key (scope, part)
) with (fillfactor = 50);
alter table public.live_marks enable row level security;
revoke all on public.live_marks from anon;
revoke all on public.live_marks from authenticated;

-- Raises the numbers. It never waits long and never fails the change that caused it:
-- when another change holds the same number, a second part of it is raised instead.
create or replace function public.live_bump(p_scopes text[])
returns void language plpgsql security definer set search_path = '' set lock_timeout = '300ms' as $$
begin
  if p_scopes is null or cardinality(p_scopes) = 0 then return; end if;
  begin
    insert into public.live_marks as m (scope, part, n)
    select s, 0, 1 from (select distinct x as s from unnest(p_scopes) x where x is not null order by 1) d
    on conflict (scope, part) do update set n = m.n + 1;
  exception when others then
    begin
      insert into public.live_marks as m (scope, part, n)
      select s, 1 + floor(random() * 1000000)::int, 1 from (select distinct x as s from unnest(p_scopes) x where x is not null order by 1) d
      on conflict (scope, part) do update set n = m.n + 1;
    exception when others then
      null;
    end;
  end;
end $$;

-- Which numbers one changed row belongs to.
create or replace function public.live_scopes(p_table text, j jsonb)
returns setof text language plpgsql stable security definer set search_path = '' as $$
declare
  v_user text := j ->> 'user_id';
  v_cohort text := j ->> 'cohort_id';
begin
  if p_table = 'notifications' then
    return next 'u:' || v_user;
    return;
  end if;
  if p_table = 'feature_flags' then
    return next 'all';
    return;
  end if;
  return next 'a';
  -- What the whole batch sees.
  if p_table = 'clinic_sessions' then
    return query select k || c from jsonb_array_elements_text(j -> 'cohort_ids') c, unnest(array['c:', 'a:']) k;
    return;
  end if;
  if p_table in ('clinic_day_notes', 'clinic_opd_settings', 'clinic_opd_rounds') then
    return next 'c:' || v_cohort;
    return next 'a:' || v_cohort;
    return;
  end if;
  -- An answer belongs to the one who asked.
  if p_table = 'doubt_replies' then
    return query select 'u:' || d.user_id from public.doubts d where d.id = (j ->> 'doubt_id')::uuid;
    return next 'a0';
    return;
  end if;
  if v_user is not null then return next 'u:' || v_user; end if;
  if v_cohort is not null then
    return next 'a:' || v_cohort;
  elsif j ? 'session_id' then
    return query select 'a:' || c from public.clinic_sessions s, unnest(s.cohort_ids) c where s.id = (j ->> 'session_id')::uuid;
  else
    return next 'a0';
  end if;
  -- Reached, late and moved days: the one they travel with sees it too.
  if p_table in ('clinic_day_taps', 'clinic_travel', 'clinic_opd_assignments') and v_user is not null then
    return query
      select 'u:' || o.user_id from public.clinic_opd_pairs me join public.clinic_opd_pairs o on o.cohort_id = me.cohort_id and o.pair_id = me.pair_id and o.user_id <> me.user_id
      where me.cohort_id = v_cohort::uuid and me.user_id = v_user::uuid;
  end if;
end $$;

-- One run for each change, however many rows it touches.
create or replace function public.live_touch()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v text[];
begin
  begin
    if tg_op = 'INSERT' then
      select array_agg(distinct s) into v from is_ r cross join lateral public.live_scopes(tg_table_name::text, to_jsonb(r) - 'body_html') s;
    elsif tg_op = 'DELETE' then
      select array_agg(distinct s) into v from was_ r cross join lateral public.live_scopes(tg_table_name::text, to_jsonb(r) - 'body_html') s;
    else
      select array_agg(distinct s) into v from (select to_jsonb(r) - 'body_html' as j from is_ r union all select to_jsonb(r) - 'body_html' from was_ r) x cross join lateral public.live_scopes(tg_table_name::text, x.j) s;
    end if;
    perform public.live_bump(v);
  exception when others then
    null; -- the change itself is what matters
  end;
  return null;
end $$;

-- Watch a table. Any later database step may call this for its own table:  select public.live_watch('my_table');
create or replace function public.live_watch(p_table text)
returns boolean language plpgsql set search_path = '' as $$
begin
  if to_regclass('public.' || quote_ident(p_table)) is null then return false; end if;
  execute format('drop trigger if exists live_ins on public.%I', p_table);
  execute format('drop trigger if exists live_upd on public.%I', p_table);
  execute format('drop trigger if exists live_del on public.%I', p_table);
  execute format('create trigger live_ins after insert on public.%I referencing new table as is_ for each statement execute function public.live_touch()', p_table);
  -- Reading a notice changes nothing on another screen.
  if p_table <> 'notifications' then
    execute format('create trigger live_upd after update on public.%I referencing old table as was_ new table as is_ for each statement execute function public.live_touch()', p_table);
    execute format('create trigger live_del after delete on public.%I referencing old table as was_ for each statement execute function public.live_touch()', p_table);
  end if;
  return true;
end $$;

create or replace function public.live_tables()
returns text[] language sql immutable set search_path = '' as $$
  select array['clinic_sessions', 'clinic_day_notes', 'clinic_opd_settings', 'clinic_opd_rounds', 'clinic_attendance', 'clinic_session_leaves', 'clinic_session_joins',
    'clinic_online_marks', 'clinic_online_requests', 'clinic_day_taps', 'clinic_travel', 'clinic_leave_requests', 'clinic_day_requests', 'clinic_opd_assignments',
    'clinic_case_records', 'clinic_case_papers', 'clinic_case_logs', 'clinic_team_members', 'clinic_team_updates', 'notifications', 'doubts', 'doubt_replies',
    'submissions', 'call_bookings', 'course_requests', 'app_deletion_requests', 'feature_flags']
$$;
create or replace function public.live_on()
returns text language plpgsql set search_path = '' as $$
declare t text; n int := 0;
begin
  foreach t in array public.live_tables() loop
    if public.live_watch(t) then n := n + 1; end if;
  end loop;
  return n || ' tables watched';
end $$;
create or replace function public.live_off()
returns text language plpgsql set search_path = '' as $$
declare r record; n int := 0;
begin
  for r in select c.relname, g.tgname from pg_catalog.pg_trigger g join pg_catalog.pg_class c on c.oid = g.tgrelid join pg_catalog.pg_namespace s on s.oid = c.relnamespace
    where s.nspname = 'public' and g.tgname in ('live_ins', 'live_upd', 'live_del') loop
    execute format('drop trigger if exists %I on public.%I', r.tgname, r.relname);
    n := n + 1;
  end loop;
  return n || ' watchers taken away';
end $$;

-- The question itself: one call, one text. Students: their own things and their batches. Admins: one batch, or all.
create or replace function public.live_number(p_user uuid, p_admin boolean, p_cohort uuid default null)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(sum(m.n), 0)::text || '-' || count(distinct m.scope)::text
  from public.live_marks m
  where m.scope = any (
    array['all', 'u:' || p_user]
    || case when p_admin and p_cohort is null then array['a'] when p_admin then array['a:' || p_cohort, 'c:' || p_cohort, 'a0'] else array[]::text[] end
    || case when p_admin then array[]::text[] else array(select 'c:' || cm.cohort_id from public.cohort_members cm where cm.user_id = p_user) end)
$$;

revoke all on function public.live_bump(text[]), public.live_scopes(text, jsonb), public.live_touch(), public.live_watch(text), public.live_tables(), public.live_on(), public.live_off(), public.live_number(uuid, boolean, uuid) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.live_bump(text[]), public.live_scopes(text, jsonb), public.live_touch(), public.live_watch(text), public.live_on(), public.live_off(), public.live_number(uuid, boolean, uuid) from anon, authenticated';
  end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.live_number(uuid, boolean, uuid) to service_role';
  end if;
end $$;

-- =============================================================================
-- 2. Sessions: Discussion, Class or Role play, and when a student opened the link
-- =============================================================================
alter table public.clinic_sessions add column if not exists sort text;
alter table public.clinic_timetable_slots add column if not exists sort text;
alter table public.clinic_sessions drop constraint if exists clinic_sessions_sort_check;
alter table public.clinic_sessions add constraint clinic_sessions_sort_check check (sort is null or sort in ('discussion', 'class', 'role_play'));
alter table public.clinic_timetable_slots drop constraint if exists clinic_timetable_slots_sort_check;
alter table public.clinic_timetable_slots add constraint clinic_timetable_slots_sort_check check (sort is null or sort in ('discussion', 'class', 'role_play'));

-- Opening the link is never attendance, so it has its own place.
create table if not exists public.clinic_session_joins (
  session_id uuid not null references public.clinic_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (session_id, user_id)
);
create index if not exists clinic_session_joins_user on public.clinic_session_joins (user_id);
alter table public.clinic_session_joins enable row level security;
revoke all on public.clinic_session_joins from anon;
revoke all on public.clinic_session_joins from authenticated;

-- =============================================================================
-- 3. Messages: "I have read it", and written now, sent tomorrow at 9
-- =============================================================================
alter table public.notifications add column if not exists ask_read boolean not null default false;
alter table public.notifications add column if not exists have_read_at timestamptz;
create index if not exists notifications_batch_idx on public.notifications (batch_id) where batch_id is not null;

create table if not exists public.message_schedule (
  id uuid primary key default gen_random_uuid(),
  send_at timestamptz not null,
  status text not null default 'waiting' check (status in ('waiting', 'sending', 'sent', 'cancelled', 'failed')),
  -- Who gets it, as asked for. Groups are worked out when it goes.
  target jsonb not null check (jsonb_typeof(target) = 'object'),
  to_label text not null check (char_length(to_label) <= 200),
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 10000),
  also_email boolean not null default false,
  ask_read boolean not null default false,
  error text check (char_length(error) <= 300),
  taken_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists message_schedule_waiting on public.message_schedule (send_at) where status in ('waiting', 'sending');
alter table public.message_schedule enable row level security;
revoke all on public.message_schedule from anon;
revoke all on public.message_schedule from authenticated;

-- =============================================================================
-- 4. The new points, kept beside the old ones. Nothing shows them until the switch is on.
-- =============================================================================
-- A question answered right in a week: one row a week, however often it is answered. From today on.
create table if not exists public.answer_weeks (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  item text not null check (char_length(item) <= 260),
  -- It was wrong the last time before, so a mistake was fixed.
  fixed boolean not null default false,
  at timestamptz not null default now(),
  primary key (user_id, week, item)
);
create index if not exists answer_weeks_week on public.answer_weeks (week);
alter table public.answer_weeks enable row level security;
revoke all on public.answer_weeks from anon;
revoke all on public.answer_weeks from authenticated;

create or replace function public.keep_answer_week()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_at timestamptz;
  v_item text;
  v_fixed boolean := false;
begin
  begin
    if tg_table_name = 'answer_history' then
      if new.last_correct is not true or new.tool like 'p:%' or new.tool in ('testing', 'placement', 'daily') then return null; end if;
      if tg_op = 'UPDATE' then
        if new.last_seen_at is not distinct from old.last_seen_at and new.seen_count = old.seen_count then return null; end if;
        v_fixed := old.last_correct is false;
      end if;
      v_at := new.last_seen_at;
      v_item := new.tool || ':' || new.item;
    else
      if new.last_ok is not true or coalesce(new.right_n, 0) = 0 then return null; end if;
      if tg_op = 'UPDATE' then
        if coalesce(new.right_n, 0) <= coalesce(old.right_n, 0) then return null; end if;
        v_fixed := old.last_ok is false;
      end if;
      v_at := new.last_at;
      v_item := 'prep:' || new.item;
    end if;
    v_at := least(coalesce(v_at, now()), now());
    insert into public.answer_weeks as w (user_id, week, item, fixed, at)
    values (new.user_id, date_trunc('week', v_at at time zone 'Asia/Kolkata')::date, left(v_item, 260), v_fixed, v_at)
    on conflict (user_id, week, item) do update set fixed = true where excluded.fixed and not w.fixed;
  exception when others then
    null; -- a student's answer is never lost for the sake of points
  end;
  return null;
end $$;
revoke all on function public.keep_answer_week() from public;
do $$ begin
  if to_regclass('public.answer_history') is not null then
    drop trigger if exists keep_answer_week on public.answer_history;
    create trigger keep_answer_week after insert or update on public.answer_history for each row execute function public.keep_answer_week();
  end if;
  if to_regclass('public.prep_answers') is not null then
    drop trigger if exists keep_answer_week on public.prep_answers;
    create trigger keep_answer_week after insert or update on public.prep_answers for each row execute function public.keep_answer_week();
  end if;
end $$;

create table if not exists public.weekly_points_v2 (
  week date not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  right_points smallint not null default 0 check (right_points between 0 and 50),
  fixed smallint not null default 0 check (fixed between 0 and 25),
  helping smallint not null default 0 check (helping between 0 and 25),
  total smallint not null default 0 check (total between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (week, user_id)
);
create index if not exists weekly_points_v2_user on public.weekly_points_v2 (user_id);
alter table public.weekly_points_v2 enable row level security;
revoke all on public.weekly_points_v2 from anon;
revoke all on public.weekly_points_v2 from authenticated;

select public.live_on();

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_27_live.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_27_live.sql');
  end if;
end $$;

commit;
