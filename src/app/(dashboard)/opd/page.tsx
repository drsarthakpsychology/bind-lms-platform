import type { Metadata } from "next";

import { PageFrame, TabRow } from "@/components/ds";
import { CasePapers } from "@/components/clinic/case-papers";
import { OpdPlanCard, papersLine } from "@/components/clinic/opd-plan-card";
import { OpdScheduleCalendar } from "@/components/clinic/opd-schedule-calendar";
import { AskChange } from "@/components/clinic/change-request";
import { MySchedule } from "@/components/clinic/my-schedule";
import { OpdForm } from "@/components/clinic/opd-form";
import { OpdPanel } from "@/components/clinic/opd-panel";
import { OpdQuickActions } from "@/components/clinic/quick-actions";
import { MyPreference } from "@/components/clinic/pref-form";
import { OpdExtras } from "@/components/clinic/opd-extras";
import { notInSchedule, prefState } from "@/components/clinic/round-format";
import { TeamPanel } from "@/components/clinic/team-panel";
import { anyScannable } from "@/lib/clinic/scannable";
import { chooseBatch, loadMyOpd, loadToday, sendCaseLog } from "../_clinic/bridge";
import { askRoundChange, loadMyRound, saveChatLink, saveRoundPref, withdrawRoundChange } from "../_clinic/round-bridge";
import { askFixedDay, loadMyTeam, withdrawFixedDay } from "../_clinic/team-bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { finishMyPaper, myOpdCases, myOpdPlan, myPaperLink, removeMyAwayStretch, saveMyAvailability, saveMyAwayStretch, startMyPaper, takeBackMyPaper, tellAdminOpdProblem } from "./actions";
import { saveInterest } from "./extras-actions";

export const metadata: Metadata = { title: "OPD cases" };
export const dynamic = "force-dynamic";

/** Read on the server at request time. */
async function canScanNow(sessions: Parameters<typeof anyScannable>[0]): Promise<boolean> {
  return anyScannable(sessions, Date.now());
}

type OpdView = "plan" | "availability" | "papers";

const VIEWS: { id: OpdView; label: string; href: string }[] = [
  { id: "plan", label: "Plan & visits", href: "/opd?view=plan" },
  { id: "availability", label: "Availability & changes", href: "/opd?view=availability" },
  { id: "papers", label: "Case papers", href: "/opd?view=papers" },
];

/** The one of the three views, from the `view` query param. Anything else is `plan`. */
function viewParam(v: string | string[] | undefined): OpdView {
  const raw = Array.isArray(v) ? v[0] : v;
  return raw === "availability" || raw === "papers" ? raw : "plan";
}

/**
 * OPD in three views:
 *   Plan & visits      my days (the one list I log cases on), case progress and next visit
 *   Availability       the OPD form, my preference, my team and asking for a change
 *   Case papers        the papers I owe, upload and review notes
 * A compact summary (next visit, case progress, one action) stays on top of all three.
 * Before rounds are switched on, or with no round, each view is exactly as before.
 */
export default async function OpdPage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const sp = await searchParams;
  const view = viewParam(sp.view);
  const [res, team, mine, planRes, casesRes, todayRes] = await Promise.all([
    loadMyOpd(),
    loadMyTeam(),
    loadMyRound().catch(() => null),
    // The planned days and case papers (after the OPD planning update; before it, or on any error, left out).
    myOpdPlan().catch(() => null),
    myOpdCases().catch(() => null),
    // Only to know whether there is a class to scan today (OPD itself is never scanned).
    loadToday().catch(() => null),
  ]);
  const scan = await canScanNow(todayRes?.ok ? todayRes.data.sessions : []);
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
  // Older servers without the plan card keep the round form; otherwise everything is asked in the one OPD form.
  const form = Boolean(r) && state !== "published" && !plan;
  const av = plan?.availability;
  const showForm = Boolean(av && (av.datesSet === false || av.canEdit || av.canEditDetails || av.locked));
  // The one action worth pulling out of the summary: papers still owed (or sent back) go to Case papers.
  const primaryAction = plan && papersLine(plan.papers) ? { href: "/opd?view=papers", label: "Upload case papers" } : undefined;

  return (
    <PageFrame title="OPD cases">
      <OpdQuickActions papers={Boolean(cases)} away={Boolean(plan && (plan.availability.canEdit || plan.availability.canEditDetails))} scan={scan} />
      {plan ? <OpdPlanCard plan={plan} onFillIn="/opd?view=availability" cases upcoming={!res.ok} action={primaryAction} /> : null}
      <TabRow label="OPD" tabs={VIEWS} current={view} />

      {view === "plan" ? (
        <>
          {plan?.schedule?.length ? <OpdScheduleCalendar days={plan.schedule} /> : null}
          {res.ok ? (
            <OpdPanel
              data={res.data}
              actions={{ chooseBatch, log: sendCaseLog }}
              times={r?.round?.times ?? (team.ok ? team.data.times : undefined)}
              teamMode={published || Boolean(t?.team)}
              round={r ? (absent ? "absent" : published ? "published" : "waiting") : null}
            />
          ) : (
            <ClinicNotReady error={res.error} />
          )}
          {res.ok && res.data.extras ? <OpdExtras data={res.data.extras} save={saveInterest} /> : null}
        </>
      ) : null}

      {view === "availability" ? (
        <div id="opd-availability" className="flex min-w-0 flex-col gap-[var(--ds-section)] scroll-mt-24">
          {/* The ONE student OPD form (time, dates you cannot come, more questions, review). Replaces the separate forms. */}
          {showForm && plan ? (
            <OpdForm
              a={plan.availability}
              round={mine?.ok ? mine.data : null}
              team={t}
              times={r?.round?.times ?? (team.ok ? team.data.times : undefined)}
              actions={{ save: saveMyAvailability, stretch: { add: saveMyAwayStretch, remove: removeMyAwayStretch }, savePref: saveRoundPref, askFixedDay, tellAdmin: tellAdminOpdProblem }}
            />
          ) : null}
          {r && form ? <MyPreference data={r} actions={{ save: saveRoundPref }} /> : null}
          {r && published && !absent ? (
            <>
              <MySchedule data={r} actions={{ setChatLink: saveChatLink }} />
              <AskChange data={r} actions={{ ask: askRoundChange, withdraw: withdrawRoundChange }} />
            </>
          ) : null}
          {t && !published ? <TeamPanel data={t} actions={{ ask: askFixedDay, withdraw: withdrawFixedDay }} askHere={!showForm} /> : null}
        </div>
      ) : null}

      {view === "papers" ? (
        <div id="case-papers" className="scroll-mt-24">
          {cases ? (
            <CasePapers data={cases} actions={{ start: startMyPaper, finish: finishMyPaper, link: myPaperLink, takeBack: takeBackMyPaper }} />
          ) : null}
        </div>
      ) : null}
    </PageFrame>
  );
}
