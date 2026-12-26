-- Switches on the exact clock: the database itself calls the reminder jobs on time (GitHub ran them hours late).
-- =============================================================================
-- 2026_12_26_clock.sql
--
-- BEFORE you paste this: save the job password in the Supabase Vault with the
-- name  cron_secret  (it is the same password as CRON_SECRET on Vercel).
-- There is no password in this file. If it is not saved yet, this file stops
-- with a plain message and changes nothing.
--
-- Safe to run twice. Pasting it again also switches the clock on again.
--
--   Switch everything off:     select clock.off();
--   Switch everything on:      select clock.on();
--   Only one kind off / on:    select clock.off('task-reminders');
--                              select clock.on('task-reminders');
--   What runs now:             select jobname, schedule, active from cron.job where jobname like 'clock:%';
--
-- The database counts in UTC. India time is UTC + 5:30.
--   start-reminders    every 5 minutes, 05:30 to 00:25 India time
--   clinic-reminders   every 10 minutes, 05:30 to 00:20 India time
--   opd-plan           every 10 minutes, 05:34 to 00:24 India time
--   task-reminders     every 30 minutes, day and night (as before)
--   opd-emails         once an hour (the job itself sends nothing from 11 pm to 6 am)
--   release-scheduled  once a day, 22:07 India time
--   clock              every 10 minutes, day and night: "I am here", for the line on the System page
--   tidy               once a day, 04:10 India time: removes the clock's own notes older than 7 days
--
-- Only adds: two extensions, one schema (clock) that the website, the app and
-- signed-in people cannot reach, three functions and the timers. No existing
-- table is changed.
-- =============================================================================
begin;
set local lock_timeout = '5s';

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

create schema if not exists clock;
revoke all on schema clock from public;

-- The list of timers. One place, used by on() and by call().
create or replace function clock.jobs()
returns table (task text, schedule text)
language sql
immutable
set search_path = ''
as $$
  values
    ('start-reminders',   '*/5 0-18 * * *'),
    ('clinic-reminders',  '*/10 0-18 * * *'),
    ('opd-plan',          '4,14,24,34,44,54 0-18 * * *'),
    ('task-reminders',    '1,31 * * * *'),
    ('opd-emails',        '23 * * * *'),
    ('release-scheduled', '37 16 * * *'),
    ('clock',             '6,16,26,36,46,56 * * * *')
$$;

-- One call to the website. The password is read from the Vault each time, so a
-- new password in the Vault works at once. Runs as the caller (the database owner).
create or replace function clock.call(p_task text)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  v_secret text;
  v_waiting bigint := 0;
begin
  if not exists (select 1 from clock.jobs() j where j.task = p_task) then
    raise exception 'Unknown job: %', p_task;
  end if;

  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'cron_secret' limit 1;
  v_secret := btrim(coalesce(v_secret, ''), E' \t\r\n');
  if v_secret = '' then
    raise exception 'The job password is not in the Vault. Add it with the name cron_secret, then paste this file again.';
  end if;

  -- If the sender stood still, calls would pile up and all go out together later. Never keep more than a few.
  begin
    select count(*) into v_waiting from net.http_request_queue;
  exception when others then
    v_waiting := 0;
  end;
  if v_waiting > 20 then
    raise warning 'clock: % calls still wait, so % is left out this time', v_waiting, p_task;
    return null;
  end if;

  return net.http_get(
    url := 'https://vibhapsychology.com/api/internal/cron?task=' || p_task,
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_secret),
    timeout_milliseconds := 55000
  );
end
$$;

create or replace function clock.off(p_task text default null)
returns text
language plpgsql
set search_path = ''
as $$
declare
  r record;
  n int := 0;
begin
  for r in select j.jobid from cron.job j where j.jobname like 'clock:%' and (p_task is null or j.jobname = 'clock:' || p_task) loop
    perform cron.unschedule(r.jobid);
    n := n + 1;
  end loop;
  return n || ' timers switched off';
end
$$;

create or replace function clock.on(p_task text default null)
returns text
language plpgsql
set search_path = ''
as $$
declare
  r record;
  n int := 0;
begin
  if not exists (select 1 from vault.decrypted_secrets s where s.name = 'cron_secret' and btrim(coalesce(s.decrypted_secret, ''), E' \t\r\n') <> '') then
    raise exception 'STOP. The job password is not saved yet. Save it in the Vault with the name cron_secret, then paste this file again. Nothing was changed.';
  end if;
  if p_task is not null and not exists (select 1 from clock.jobs() j where j.task = p_task) then
    raise exception 'Unknown job: %', p_task;
  end if;
  -- Take the old timer away first, so there is never a second one of the same kind.
  perform clock.off(p_task);
  for r in select j.task, j.schedule from clock.jobs() j where p_task is null or j.task = p_task loop
    perform cron.schedule('clock:' || r.task, r.schedule, format('select clock.call(%L)', r.task));
    n := n + 1;
  end loop;
  if p_task is null then
    perform cron.schedule('clock:tidy', '40 22 * * *', $tidy$delete from cron.job_run_details where end_time < now() - interval '7 days' and command like 'select clock.call(%'$tidy$);
    n := n + 1;
  end if;
  return n || ' timers switched on';
end
$$;

revoke all on function clock.jobs(), clock.call(text), clock.on(text), clock.off(text) from public;

select clock.on();
commit;
