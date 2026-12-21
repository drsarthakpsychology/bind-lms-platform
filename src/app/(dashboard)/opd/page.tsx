import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { Fold } from "@/components/ds/parts";
import { AvailabilityForm } from "@/components/clinic/availability-form";
import { CasePapers } from "@/components/clinic/case-papers";
import { OpdPlanCard } from "@/components/clinic/opd-plan-card";
import { OpdScheduleCalendar } from "@/components/clinic/opd-schedule-calendar";
import { AskChange } from "@/components/clinic/change-request";
import { MySchedule } from "@/components/clinic/my-schedule";
import { OpdPanel } from "@/components/clinic/opd-panel";
import { OpdQuickActions } from "@/components/clinic/quick-actions";
import { MyPreference } from "@/components/clinic/pref-form";
import { notInSchedule, prefState } from "@/components/clinic/round-format";
import { TeamPanel } from "@/components/clinic/team-panel";
import { chooseBatch, loadMyOpd, sendCaseLog } from "../_clinic/bridge";
import { askRoundChange, loadMyRound, saveChatLink, saveRoundPref, withdrawRoundChange } from "../_clinic/round-bridge";
import { askFixedDay, loadMyTeam, withdrawFixedDay } from "../_clinic/team-bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { finishMyPaper, myOpdCases, myOpdPlan, myPaperLink, removeMyAwayStretch, saveMyAvailability, saveMyAwayStretch, startMyPaper, takeBackMyPaper, tellAdminOpdProblem } from "./actions";

export const metadata: Metadata = { title: "OPD cases" };
export const dynamic = "force-dynamic";

/**
 * OPD: my preference (while a round is open or closed), or after publish my
 * team, lead, team chat and a way to ask for a change; then cases done of my
 * total, my OPD days and the case count after each. Before rounds are
 * switched on, or with no round, the page is exactly as before.
 */
export default async function OpdPage() {
  const [res, team, mine, planRes, casesRes] = await Promise.all([
    loadMyOpd(),
    loadMyTeam(),
    loadMyRound().catch(() => null),
    // The planned days and case papers (after the OPD planning update; before it, or on any error, left out).
    myOpdPlan().catch(() => null),
    myOpdCases().catch(() => null),
  ]);
  const plan = planRes?.ok ? planRes.data : null;
  const cases = casesRes?.ok ? casesRes.data : null;
  // The team and round parts never block the page: before they are switched on (or on any error) they are left out.
  const t = team.ok && team.data.ready ? team.data : null;
  const r = mine?.ok && mine.data.ready && mine.data.round ? mine.data : null;
  const state = prefState(r);
  // A published schedule can come together with the next period's preference form: both show.
  const published = Boolean(r?.schedule) || r?.round?.status === "published";
  // Published, but this student has no team and no days in it: one plain line where the days go.
  const absent = notInSchedule(r);
  const form = Boolean(r) && state !== "published";
  return (
    <PageFrame title="OPD cases">
      <OpdQuickActions papers={Boolean(cases)} away={Boolean(plan && (plan.availability.canEdit || plan.availability.canEditDetails))} />
      {plan ? <OpdPlanCard plan={plan} onFillIn="#opd-availability" cases={!res.ok} /> : null}
      {plan?.schedule?.length ? <OpdScheduleCalendar days={plan.schedule} /> : null}
      {plan && plan.status === "needs_details" ? (
        <div id="opd-availability" className="scroll-mt-24">
          <AvailabilityForm a={plan.availability} save={saveMyAvailability} stretch={{ add: saveMyAwayStretch, remove: removeMyAwayStretch }} tellAdmin={tellAdminOpdProblem} />
        </div>
      ) : null}
      {res.ok ? (
        <OpdPanel
          data={res.data}
          actions={{ chooseBatch, log: sendCaseLog }}
          times={r?.round?.times ?? (team.ok ? team.data.times : undefined)}
          teamMode={published || Boolean(t?.team)}
          round={r ? (absent ? "absent" : published ? "published" : "waiting") : null}
        >
          {r && form ? <MyPreference data={r} actions={{ save: saveRoundPref }} /> : null}
          {r && published && !absent ? (
            <>
              <MySchedule data={r} actions={{ setChatLink: saveChatLink }} />
              <AskChange data={r} actions={{ ask: askRoundChange, withdraw: withdrawRoundChange }} />
            </>
          ) : null}
          {t && !published ? <TeamPanel data={t} actions={{ ask: askFixedDay, withdraw: withdrawFixedDay }} /> : null}
        </OpdPanel>
      ) : (
        <ClinicNotReady error={res.error} />
      )}
      {cases ? (
        <div id="case-papers" className="scroll-mt-24">
          <CasePapers data={cases} actions={{ start: startMyPaper, finish: finishMyPaper, link: myPaperLink, takeBack: takeBackMyPaper }} />
        </div>
      ) : null}
      {plan && plan.status !== "needs_details" && (plan.availability.canEdit || plan.availability.canEditDetails || plan.availability.locked) ? (
        <Fold title="Days you cannot come">
          <div id="opd-availability" className="py-3">
            <AvailabilityForm a={plan.availability} save={saveMyAvailability} stretch={{ add: saveMyAwayStretch, remove: removeMyAwayStretch }} tellAdmin={tellAdminOpdProblem} />
          </div>
        </Fold>
      ) : null}
    </PageFrame>
  );
}
