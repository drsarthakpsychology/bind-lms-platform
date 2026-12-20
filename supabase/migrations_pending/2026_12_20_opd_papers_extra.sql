-- 2026_12_20_opd_papers_extra.sql
-- OPD case papers: a third choice for who gets the reminder email (only students with papers needing attention). Safe to run twice.
--
-- Paste AFTER 2026_12_20_opd_adaptive.sql, outside class hours. If it stops with "lock timeout",
-- wait a minute and paste it again. Before it is pasted the website keeps working; only the
-- "students with papers needing attention" choice cannot be saved yet.
-- Undo: supabase/migrations_undo/2026_12_20_opd_papers_extra_UNDO.sql
begin;
set local lock_timeout = '5s';

do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    -- active: students still doing OPD (default); papers: only those with papers needing attention; all: every student in the cohort.
    alter table public.clinic_opd_email_settings drop constraint if exists clinic_opd_email_settings_audience_check;
    alter table public.clinic_opd_email_settings add constraint clinic_opd_email_settings_audience_check check (audience in ('active', 'papers', 'all'));
  end if;
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_opd_papers_extra.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_opd_papers_extra.sql');
  end if;
end $$;

commit;
