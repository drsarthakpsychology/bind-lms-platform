-- Undo of 2026_12_20_opd_pairs_mail.sql: removes the travel pairs (every link saved) and the changed days email switch and its send marks. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.clinic_opd_pairs;
do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    alter table public.clinic_opd_email_settings drop column if exists change_emails;
    alter table public.clinic_opd_email_settings drop column if exists change_emails_at;
  end if;
  if to_regclass('public.clinic_opd_events') is not null then
    drop index if exists public.clinic_opd_events_to_email;
    alter table public.clinic_opd_events drop column if exists email_key;
    alter table public.clinic_opd_events drop column if exists emailed_at;
  end if;
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_20_opd_pairs_mail.sql';
  end if;
end $$;
commit;
