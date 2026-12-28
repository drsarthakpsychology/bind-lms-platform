-- Undo for 2026_12_28_parent_yes.sql: every recorded yes of a parent is gone, with its history and who was under 18.
-- Before you paste this: write down or print what you must keep. The scans stay in the private store "parent-consents"; empty it by hand in Storage. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.parent_consents;
drop table if exists public.parent_age_answers;
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_28_parent_yes.sql';
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
