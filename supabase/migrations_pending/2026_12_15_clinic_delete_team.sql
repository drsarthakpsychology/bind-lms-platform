-- OPD teams: delete a team only while nobody is in it, in one step (15 Dec 2026).
-- Paste order: after 2026_12_06_opd_teams.sql (needs clinic_teams and clinic_team_members).
-- Safe to run more than once (create or replace). Changes no existing row.
-- The website and the app work before and after this runs. Before it, Delete team
-- reads the members again and then deletes (a very small window where a student
-- moved in at the same moment could lose the team). After it, the check and the
-- delete happen together: the team row is locked, so a student being added at the
-- same moment waits, and then either the delete refuses or the add finds the team gone.
-- Only the server (service role) can call it.

create or replace function public.clinic_delete_empty_team(p_cohort uuid, p_team uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Lock the team. Adding or moving a member checks this row (foreign key), so it waits for us.
  perform 1 from public.clinic_teams where id = p_team and cohort_id = p_cohort for update;
  if not found then
    return 'gone';
  end if;
  if exists (select 1 from public.clinic_team_members where team_id = p_team) then
    return 'not_empty';
  end if;
  delete from public.clinic_teams where id = p_team and cohort_id = p_cohort;
  return 'deleted';
end;
$$;

revoke all on function public.clinic_delete_empty_team(uuid, uuid) from public, anon, authenticated;
grant execute on function public.clinic_delete_empty_team(uuid, uuid) to service_role;
