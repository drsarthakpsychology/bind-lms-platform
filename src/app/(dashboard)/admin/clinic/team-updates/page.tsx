import { teamAdminRemoveAction, teamAdminReplyAction, teamUpdatesAdminAction } from "@/lib/clinic/team-update-actions";
import { AdminPage, Empty, btn, control } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { clinicAdmin } from "../_ui/page-bits";
import { TeamUpdatesList } from "../_ui/team-updates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team updates" };

/** Every team lead's updates and the replies to them, in one list. */
export default async function TeamUpdatesPage({ searchParams }: { searchParams: Promise<{ cohort?: string; team?: string; q?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const res = await teamUpdatesAdminAction({ cohort, team: sp.team, q: sp.q });
  return (
    <AdminPage title="Team updates" back={{ href: "/admin/clinic/teams", label: "OPD teams" }} width="default">
      {!res.ok ? (
        <ClinicLoadError res={res} what="team updates" href="/admin/clinic/team-updates" />
      ) : !res.data.ready ? (
        <Empty>Team updates are not switched on yet. They start once the database update is run.</Empty>
      ) : (
        <>
          <form action="/admin/clinic/team-updates" className="flex min-w-0 flex-wrap gap-2">
            {cohort ? <input type="hidden" name="cohort" value={cohort} /> : null}
            <select name="team" defaultValue={sp.team ?? ""} aria-label="Team" className={control}>
              <option value="">All teams</option>
              {res.data.teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}, {t.cohortName}
                </option>
              ))}
            </select>
            <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Search words or names" aria-label="Search words or names" className={`${control} flex-1`} />
            <button type="submit" className={btn.quiet}>
              Show
            </button>
          </form>
          <TeamUpdatesList updates={res.data.updates} canWrite={canWrite} actions={{ reply: teamAdminReplyAction, remove: teamAdminRemoveAction }} />
        </>
      )}
    </AdminPage>
  );
}
