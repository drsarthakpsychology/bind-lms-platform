import { teamAdminRemoveAction, teamAdminReplyAction, teamUpdatesAdminAction } from "@/lib/clinic/team-update-actions";
import { UrlFilters } from "@/components/filters/filter-button";
import { requireAdmin } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { nowMs } from "@/lib/crm/stages";
import { laterLine, myTalkLater, talkUntil } from "@/lib/today/later";
import { AdminPage, Empty, control } from "../../_v2/kit";
import { ClinicLoadError } from "../_ui/load-error";
import { clinicAdmin } from "../_ui/page-bits";
import { TeamUpdatesList } from "../_ui/team-updates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team updates" };

/** Every team lead's updates and the replies to them, in one list. */
export default async function TeamUpdatesPage({ searchParams }: { searchParams: Promise<{ cohort?: string; team?: string; q?: string }> }) {
  const sp = await searchParams;
  const [me, now] = [await requireAdmin(), nowMs()];
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const res = await teamUpdatesAdminAction({ cohort, team: sp.team, q: sp.q });
  const aside = me && res.ok ? await myTalkLater(clinicDb(), me.id, now) : [];
  const later: Record<string, string> = {};
  if (res.ok)
    for (const u of res.data.updates) {
      const last = [...u.replies].reverse().find((r) => !r.removed);
      const until = talkUntil(aside, `team:${u.id}`, last?.at ?? u.at);
      if (until) later[u.id] = laterLine(until, now);
    }
  return (
    <AdminPage title="Team updates" back={{ href: `/admin/clinic/teams${cohort ? `?cohort=${cohort}` : ""}`, label: "OPD teams" }} width="default">
      {!res.ok ? (
        <ClinicLoadError res={res} what="team updates" href="/admin/clinic/team-updates" />
      ) : !res.data.ready ? (
        <Empty>Team updates are not switched on yet. They start once the database update is run.</Empty>
      ) : (
        <>
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <form action="/admin/clinic/team-updates" role="search" className="min-w-0 flex-1 basis-40 sm:max-w-sm">
              {cohort ? <input type="hidden" name="cohort" value={cohort} /> : null}
              {sp.team ? <input type="hidden" name="team" value={sp.team} /> : null}
              <input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="Search words or names" aria-label="Search words or names" className={`${control} w-full`} />
            </form>
            <UrlFilters groups={[{ id: "team", label: "Team", options: [{ value: "", label: "All teams" }, ...res.data.teams.map((t) => ({ value: t.id, label: `${t.name}, ${t.cohortName}` }))] }]} />
          </div>
          <TeamUpdatesList updates={res.data.updates} later={later} canWrite={canWrite} actions={{ reply: teamAdminReplyAction, remove: teamAdminRemoveAction }} />
        </>
      )}
    </AdminPage>
  );
}
