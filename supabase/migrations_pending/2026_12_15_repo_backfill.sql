-- Repo backfill: writes down rules that should already be on the live database, so a database
-- rebuilt from these files matches it. Changes nothing on the live site when they are already there.
--
-- PASTE ORDER: any time, in any order with the other files. It needs only the
-- submissions, certificates and media_assets tables, which are live.
--
-- What it does, in plain words:
--   1. One hand-in per student per task. If the live database already has this
--      rule (2026_12_13_lecture_tasks.sql made it), nothing happens. If some
--      student has two hand-ins for one task, the rule is NOT made and a notice
--      says how many; nothing fails and nothing is deleted.
--   2. Row security (the database's own "who may read this row" switch) on the
--      certificates and media_assets tables. If it is already on, nothing
--      changes. If it is off, this file does NOT switch it on (that could stop
--      lectures playing if a read rule is missing); it prints a notice instead,
--      so a developer can check the rules first.
--
-- Row security, said plainly: this file never switches row security on. If it
-- is already on, nothing changes. If it is off, the file only prints a notice
-- saying so, and a developer decides. (On 15 Dec it was on for both tables.)
--
-- Not in this file, on purpose:
--   * page_visits and doubts_legacy tables: their exact live shape must be
--     copied from the live database first; writing them from guesses could
--     make a rebuilt database differ from the live one.
--   * One task per lecture: the owner has not yet confirmed that rule, so it
--     is not made.
--
-- Safe to run twice: every step looks before it acts.

begin;

-- 1. One hand-in per student per task.
do $$
declare
  dups integer;
begin
  if to_regclass('public.submissions') is null then
    raise notice 'repo_backfill: submissions table not found; skipped';
    return;
  end if;
  if exists (
    select 1 from pg_index i
    where i.indrelid = 'public.submissions'::regclass and i.indisunique
      and (select array_agg(a.attname::text order by a.attname) from pg_attribute a where a.attrelid = i.indrelid and a.attnum = any(i.indkey)) = array['assignment_id', 'user_id']
  ) then
    raise notice 'repo_backfill: one hand-in per student per task is already a rule; nothing changed';
  else
    -- Hold new hand-ins for the moment of the count and the rule (no new pair can slip in between).
    lock table public.submissions in share mode;
    select count(*) into dups from (select 1 from public.submissions group by assignment_id, user_id having count(*) > 1) d;
    if dups = 0 then
      create unique index if not exists submissions_one_per_student on public.submissions (assignment_id, user_id);
      raise notice 'repo_backfill: one hand-in per student per task is now a rule';
    else
      raise notice 'repo_backfill: % task and student pairs have more than one hand-in; rule not made. Tell your developer.', dups;
    end if;
  end if;
end $$;

-- 2. Row security on certificates and media_assets: recorded when on, reported when off.
do $$
declare
  t text;
  is_on boolean;
begin
  foreach t in array array['certificates', 'media_assets'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'repo_backfill: table % not found; skipped', t;
      continue;
    end if;
    select c.relrowsecurity into is_on from pg_class c where c.oid = ('public.' || t)::regclass;
    if is_on then
      -- Already on: this line changes nothing, it writes the fact into the repo.
      execute format('alter table public.%I enable row level security', t);
    else
      raise notice 'repo_backfill: row security is OFF on %; not switched on here. Tell your developer to check its read rules first.', t;
    end if;
  end loop;
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_15_repo_backfill.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_15_repo_backfill.sql');
  end if;
end $$;

commit;
