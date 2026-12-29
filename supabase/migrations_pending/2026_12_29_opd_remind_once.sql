-- 2026_12_29_opd_remind_once.sql
-- The "Remind about case counts" notice now sends once per OPD day, not over and over.
-- `reminded_at` on an assignment records when the admin last reminded the student about
-- that day's missing case count; a reminder is only offered again for a new day (a new
-- assignment), never the same one twice. Safe to run twice.
--
-- Before it is pasted the reminder works exactly as before (no marker, so every due day
-- still reminds). Undo: none needed; deleting the column returns to the old behaviour.
begin;
set local lock_timeout = '5s';

alter table public.clinic_opd_assignments add column if not exists reminded_at timestamptz;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_29_opd_remind_once.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_29_opd_remind_once.sql');
  end if;
end $$;

commit;
