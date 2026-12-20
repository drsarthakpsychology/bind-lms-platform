-- 2026_12_20_opd_papers_extra.sql
-- OPD case papers: a third choice for who gets the reminder email (only students with papers needing attention), the moment reminder emails were switched on, a "removed" stamp for papers removed after the keeping period, and tighter reading of paper rows (only the student, the Super Admin and staff allowed to review papers; the storage key never). Safe to run twice.
--
-- Paste AFTER 2026_12_20_opd_adaptive.sql, outside class hours. If it stops with "lock timeout",
-- wait a minute and paste it again. Before it is pasted the website keeps working; only the
-- "students with papers needing attention" choice cannot be saved yet and "Remove old papers"
-- answers that it needs this update. Nothing is removed by this file.
-- Needs 2026_12_20_opd_adaptive.sql first (2026_12_20_opd_permissions.sql may come before or after).
-- Undo: supabase/migrations_undo/2026_12_20_opd_papers_extra_UNDO.sql
begin;
set local lock_timeout = '5s';

do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    -- active: students still doing OPD (default); papers: only those with papers needing attention; all: every student in the cohort.
    alter table public.clinic_opd_email_settings drop constraint if exists clinic_opd_email_settings_audience_check;
    alter table public.clinic_opd_email_settings add constraint clinic_opd_email_settings_audience_check check (audience in ('active', 'papers', 'all'));
    -- When emails were last switched on: a period that fell due before that moment is never sent late.
    alter table public.clinic_opd_email_settings add column if not exists enabled_at timestamptz;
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

-- Who may read paper rows (file name, review note) when signed in: the student who uploaded it
-- (unchanged), the Super Admin, and a View Admin with "opd.papers.review" for that cohort or every
-- cohort (2026_12_20_opd_permissions.sql; until it is pasted, only the Super Admin). Not every View
-- Admin. The server (service role) is not affected.
create or replace function public.clinic_can_review_papers(p_cohort uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  ok boolean := false;
begin
  if uid is null then
    return false;
  end if;
  if exists (select 1 from public.profiles p where p.id = uid and p.role = 'admin') then
    return true;
  end if;
  if to_regclass('public.staff_permissions') is null then
    return false;
  end if;
  execute 'select exists (select 1 from public.staff_permissions g join public.profiles p on p.id = g.user_id and p.role = ''view_admin''
           where g.user_id = $1 and g.permission = ''opd.papers.review'' and (g.cohort_id is null or g.cohort_id = $2))'
    into ok using uid, p_cohort;
  return coalesce(ok, false);
end $$;
revoke all on function public.clinic_can_review_papers(uuid) from public;
revoke all on function public.clinic_can_review_papers(uuid) from anon;
grant execute on function public.clinic_can_review_papers(uuid) to authenticated;
grant execute on function public.clinic_can_review_papers(uuid) to service_role;

do $$
begin
  if to_regclass('public.clinic_case_papers') is not null then
    -- Replaces the "every admin" rule from 2026_12_20_opd_adaptive.sql.
    drop policy if exists clinic_case_papers_admin_select on public.clinic_case_papers;
    create policy clinic_case_papers_admin_select on public.clinic_case_papers for select to authenticated
      using ((select public.clinic_can_review_papers(cohort_id)));
    -- The storage key (r2_key) is never readable by a signed-in user, the student included:
    -- every column but that one.
    revoke select on public.clinic_case_papers from authenticated;
    grant select (id, case_id, cohort_id, user_id, kind, version, bytes, sha256, original_name, status, client_id, due_on, late,
                  uploaded_at, reviewer_id, reviewed_at, review_note, created_at, updated_at, removed_at, removed_by)
      on public.clinic_case_papers to authenticated;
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
