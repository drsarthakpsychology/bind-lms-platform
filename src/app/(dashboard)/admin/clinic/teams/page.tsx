import Link from "next/link";
import { redirect } from "next/navigation";

import { loadOverview } from "../../../_clinic/bridge";
import { changeTeam, decideFixedDay, loadDayRequests, loadTeamSchedule, loadTeams, makeTeams, messageTeam, saveTeamTimes, updateTeamSchedule } from "../../../_clinic/team-bridge";
import { opdSetList } from "@/lib/clinic/engine/actions";
import { findFrom } from "@/lib/admin/find";
import type { ClinicTeamsModeFields } from "@/lib/app-api/contract";
import { AdminPage, Notice, link } from "../../_v2/kit";
import { OpdSteps } from "../_ui/opd-steps";
import type { OpdPlace } from "../_ui/opd-steps-logic";
import { ClinicLoadError } from "../_ui/load-error";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { DayRequestQueue, TeamScheduleView } from "../_ui/team-schedule";
import { TeamsAdmin } from "../_ui/teams";

export const dynamic = "force-dynamic";
export const metadata = { title: "OPD" };

const VIEWS = [
  { id: "teams", place: "teams" },
  { id: "requests", place: "fixed" },
  { id: "schedule", place: "team-days" },
] as const satisfies readonly { id: string; place: OpdPlace }[];
type View = (typeof VIEWS)[number]["id"];

/** OPD by teams: pick leads and make teams, decide fixed day requests, and the schedule by day (it updates itself). */
export default async function OpdTeamsPage({ searchParams }: { searchParams: Promise<{ cohort?: string; view?: string; status?: string; q?: string; show?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const view: View = VIEWS.some((v) => v.id === sp.view) ? (sp.view as View) : "teams";
  const ov = await loadOverview(cohort);
  if (!ov.ok || !ov.data.cohortId) {
    return <AdminPage title="OPD">{ov.ok ? <p className="type-small text-muted-foreground">Make a cohort first.</p> : <ClinicLoadError res={ov} what="OPD teams" />}</AdminPage>;
  }
  const cohortId = ov.data.cohortId;
  // Same day every week requests are answered on the one Requests page.
  if (view === "requests") redirect(`/admin/clinic/requests?cohort=${cohortId}#opd`);
  const href = (v: string, extra = "") => `/admin/clinic/teams?view=${v}&cohort=${cohortId}${extra}`;
  const status = sp.status === "all" ? "all" : "pending";
  const teams = await loadTeams(cohortId);
  const roundMode = teams.ok && (teams.data as typeof teams.data & ClinicTeamsModeFields).mode === "round";
  return (
    <AdminPage title="OPD" actions={<CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(id) => `/admin/clinic/teams?view=${view}&cohort=${id}`} />}>
      {roundMode ? (
        <Notice>
          <span>
            This batch&apos;s schedule is made from students&apos; choices.{" "}
            <Link className={link} href={`/admin/clinic/schedule?view=make&cohort=${cohortId}`}>
              Open step 4, Schedule
            </Link>{" "}
            to change it.
          </span>
        </Notice>
      ) : null}
      <OpdSteps cohortId={cohortId} here={VIEWS.find((v) => v.id === view)!.place} />
      {view === "teams" ? <TeamsBody res={teams} canWrite={canWrite} find={findFrom(sp)} /> : null}
      {view === "requests" ? <RequestsBody cohortId={cohortId} status={status} canWrite={canWrite} href={href} /> : null}
      {view === "schedule" ? <ScheduleBody cohortId={cohortId} canWrite={canWrite} /> : null}
    </AdminPage>
  );
}

function TeamsBody({ res, canWrite, find }: { res: Awaited<ReturnType<typeof loadTeams>>; canWrite: boolean; find: { query: string | null; chip: string | null } }) {
  return res.ok ? <TeamsAdmin data={res.data} actions={{ make: makeTeams, change: changeTeam, saveTimes: saveTeamTimes, message: messageTeam, ...(canWrite ? { addToOpd: opdSetList } : {}) }} canWrite={canWrite} find={find} /> : <ClinicLoadError res={res} what="the teams" />;
}

async function RequestsBody({ cohortId, status, canWrite, href }: { cohortId: string; status: "pending" | "all"; canWrite: boolean; href: (v: string, extra?: string) => string }) {
  const res = await loadDayRequests(cohortId, status);
  return (
    <>
      <p className="type-small">
        <Link className="font-semibold text-link underline-offset-4 hover:underline" href={href("requests", status === "all" ? "" : "&status=all")}>
          {status === "all" ? "Show waiting only" : "Show all"}
        </Link>
      </p>
      {res.ok ? <DayRequestQueue data={res.data} decide={decideFixedDay} canWrite={canWrite} /> : <ClinicLoadError res={res} what="same day every week requests" />}
    </>
  );
}

async function ScheduleBody({ cohortId, canWrite }: { cohortId: string; canWrite: boolean }) {
  const res = await loadTeamSchedule(cohortId);
  return res.ok ? <TeamScheduleView data={res.data} update={updateTeamSchedule} canWrite={canWrite} /> : <ClinicLoadError res={res} what="the schedule" />;
}
