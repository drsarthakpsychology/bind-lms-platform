-- 2026_12_20_opd_papers_extra.sql
-- OPD case papers: a third choice for who gets the reminder email (only students with papers needing attention), and a "removed" stamp for papers removed after the keeping period. Safe to run twice.
--
-- Paste AFTER 2026_12_20_opd_adaptive.sql, outside class hours. If it stops with "lock timeout",
-- wait a minute and paste it again. Before it is pasted the website keeps working; only the
-- "students with papers needing attention" choice cannot be saved yet and "Remove old papers"
-- answers that it needs this update. Nothing is removed by this file.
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

-- Papers removed by the Super Admin's "Remove old papers" (3 years after the cohort was completed):
-- the PDF is deleted from storage, the row stays as the record that it existed and was removed.
do $$
begin
  if to_regclass('public.clinic_case_papers') is not null then
    alter table public.clinic_case_papers add column if not exists removed_at timestamptz;
    alter table public.clinic_case_papers add column if not exists removed_by uuid references auth.users (id) on delete set null;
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
