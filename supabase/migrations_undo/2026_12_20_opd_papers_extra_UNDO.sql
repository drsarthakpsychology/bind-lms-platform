-- Undo for 2026_12_20_opd_papers_extra.sql. Safe to run twice.
-- Cohorts set to "papers" go back to "active" (students still doing OPD). The "removed" stamps on
-- papers are dropped (the files stay deleted).
begin;
set local lock_timeout = '5s';

do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    update public.clinic_opd_email_settings set audience = 'active' where audience = 'papers';
    alter table public.clinic_opd_email_settings drop constraint if exists clinic_opd_email_settings_audience_check;
    alter table public.clinic_opd_email_settings add constraint clinic_opd_email_settings_audience_check check (audience in ('active', 'all'));
    alter table public.clinic_opd_email_settings drop column if exists enabled_at;
  end if;
end $$;

do $$
begin
  if to_regclass('public.clinic_case_papers') is not null then
    -- Back to the rule of 2026_12_20_opd_adaptive.sql: every admin reads paper rows.
    drop policy if exists clinic_case_papers_admin_select on public.clinic_case_papers;
    create policy clinic_case_papers_admin_select on public.clinic_case_papers for select to authenticated using ((select public.is_admin()));
    revoke select on public.clinic_case_papers from authenticated;
    grant select on public.clinic_case_papers to authenticated;
    alter table public.clinic_case_papers drop column if exists removed_by;
    alter table public.clinic_case_papers drop column if exists removed_at;
  end if;
end $$;

drop function if exists public.clinic_can_review_papers(uuid);

commit;
