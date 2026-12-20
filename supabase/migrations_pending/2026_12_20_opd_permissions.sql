-- 2026_12_20_opd_permissions.sql
-- Staff permissions for OPD (who may review case papers, change schedules, enter cases), and gives every View Admin "review papers". Safe to run twice.
--
-- Paste after 2026_12_20_opd_adaptive.sql (it also works on its own), outside class hours.
-- If it stops with "lock timeout", wait a minute and paste it again.
-- The Super Admin can always do everything; these permissions only add to what a View Admin can do.
-- A permission with no cohort counts for every cohort.
--   opd.papers.review  open, download, approve, ask for changes on, or refuse case papers
--   opd.schedule       add, move, pin and remove OPD days; run the planner
--   opd.cases          enter offline cases and correct case counts
--   opd.settings       change the planner rules and reminder emails
--   cohorts.manage     mark a cohort completed or reopen it
-- Server only: row security is on with no rules, so nobody signed in can read or change it directly.
-- Undo: supabase/migrations_undo/2026_12_20_opd_permissions_UNDO.sql
begin;
-- Fail fast instead of making page reads queue behind this paste.
set local lock_timeout = '5s';

create table if not exists public.staff_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  permission text not null check (permission in ('opd.papers.review', 'opd.schedule', 'opd.cases', 'opd.settings', 'cohorts.manage')),
  cohort_id uuid references public.cohorts (id) on delete cascade,
  note text check (note is null or char_length(note) <= 300),
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now()
);
create unique index if not exists staff_permissions_once
  on public.staff_permissions (user_id, permission, coalesce(cohort_id, '00000000-0000-0000-0000-000000000000'::uuid));
create index if not exists staff_permissions_cohort on public.staff_permissions (cohort_id) where cohort_id is not null;

alter table public.staff_permissions enable row level security;
revoke all on public.staff_permissions from anon;
revoke all on public.staff_permissions from authenticated;

-- True when the person may do this for the cohort: the Super Admin always; a View Admin with the
-- permission for that cohort or for every cohort. Anyone else (a student, or a View Admin whose
-- role was taken away) never, even if an old grant is still there.
create or replace function public.has_staff_permission(p_user uuid, p_permission text, p_cohort uuid default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = p_user and p.role = 'admin')
      or exists (
        select 1
        from public.staff_permissions g
        join public.profiles p on p.id = g.user_id and p.role = 'view_admin'
        where g.user_id = p_user
          and g.permission = p_permission
          and (g.cohort_id is null or g.cohort_id = p_cohort)
      );
$$;
revoke all on function public.has_staff_permission(uuid, text, uuid) from public;
revoke all on function public.has_staff_permission(uuid, text, uuid) from anon;
revoke all on function public.has_staff_permission(uuid, text, uuid) from authenticated;
grant execute on function public.has_staff_permission(uuid, text, uuid) to service_role;

-- Owner default: every View Admin may review case papers (all cohorts). Remove a row to take it away.
insert into public.staff_permissions (user_id, permission, cohort_id, note)
select p.id, 'opd.papers.review', null, 'Default when OPD papers started (20 Dec 2026)'
from public.profiles p
where p.role = 'view_admin'
  and not exists (
    select 1 from public.staff_permissions g
    where g.user_id = p.id and g.permission = 'opd.papers.review' and g.cohort_id is null
  );

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_opd_permissions.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_opd_permissions.sql');
  end if;
end $$;

commit;
