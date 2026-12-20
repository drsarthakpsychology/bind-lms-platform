-- Undo for 2026_12_20_opd_papers_extra.sql. Safe to run twice.
-- Cohorts set to "papers" go back to "active" (students still doing OPD).
begin;
set local lock_timeout = '5s';

do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    update public.clinic_opd_email_settings set audience = 'active' where audience = 'papers';
    alter table public.clinic_opd_email_settings drop constraint if exists clinic_opd_email_settings_audience_check;
    alter table public.clinic_opd_email_settings add constraint clinic_opd_email_settings_audience_check check (audience in ('active', 'all'));
  end if;
end $$;

commit;
