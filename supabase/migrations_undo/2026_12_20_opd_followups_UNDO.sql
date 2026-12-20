-- Undo of 2026_12_20_opd_followups.sql: removes the stretches of OPD days away (and every stretch saved) and the reminder emails' switch on time. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.clinic_opd_away_ranges;
do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    alter table public.clinic_opd_email_settings drop column if exists enabled_at;
  end if;
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_20_opd_followups.sql';
  end if;
end $$;
commit;
