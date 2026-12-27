-- Undo for 2026_12_27_team_numbers.sql: no team sees any number, and it is forgotten who saw the page and whose number was hidden.
-- Numbers themselves stay. Only paste this if the owner decides to go back. Safe to run twice.
begin;
set local lock_timeout = '5s';
-- The website from before this step reads the old yes again: a number that was hidden must not come back with it.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'clinic_phone_sharing' and column_name = 'hidden_at') then
    execute 'update public.clinic_phone_sharing set share = false where hidden_at is not null';
  end if;
end $$;
alter table public.clinic_phone_sharing drop column if exists told_at;
alter table public.clinic_phone_sharing drop column if exists old_app_at;
alter table public.clinic_phone_sharing drop column if exists asked_doubt;
alter table public.clinic_phone_sharing drop column if exists hidden_by;
alter table public.clinic_phone_sharing drop column if exists hidden_at;
alter table public.clinic_phone_sharing alter column share drop default;
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_27_team_numbers.sql';
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
