-- Undo for 2026_12_28_own_name.sql: takes away its two checks. No name and no row is changed. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop trigger if exists protect_profile_name on public.profiles;
drop function if exists public.protect_profile_name();
drop trigger if exists protect_details_name on public.student_details;
drop function if exists public.protect_details_name();
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_28_own_name.sql';
  end if;
end $$;
commit;
