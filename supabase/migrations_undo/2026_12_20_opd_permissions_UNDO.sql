-- Undo for 2026_12_20_opd_permissions.sql.
-- Only paste this if the owner decides to go back. Safe to run twice.
-- After it, only the Super Admin can review case papers or make OPD changes; View Admins can still look.
begin;

drop function if exists public.has_staff_permission(uuid, text, uuid);
drop table if exists public.staff_permissions;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_20_opd_permissions.sql';
  end if;
end $$;

commit;
