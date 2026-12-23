import type { Metadata } from "next";

import { PageFrame, TabRow } from "@/components/ds";
import { CasePapers } from "@/components/clinic/case-papers";
import { VisitSend } from "@/components/clinic/visit-send";
import { OpdPlanCard } from "@/components/clinic/opd-plan-card";
import { OpdScheduleCalendar } from "@/components/clinic/opd-schedule-calendar";
import { AskChange } from "@/components/clinic/change-request";
import { MySchedule } from "@/components/clinic/my-schedule";
import { OpdForm } from "@/components/clinic/opd-form";
import { CaseCount, OpdPanel } from "@/components/clinic/opd-panel";
import { OpdQuickActions } from "@/components/clinic/quick-actions";
import { MyPreference } from "@/components/clinic/pref-form";
import { OpdExtras } from "@/components/clinic/opd-extras";
import { notInSchedule, prefState } from "@/components/clinic/round-format";
import { TeamPanel } from "@/components/clinic/team-panel";
import { offerScan } from "@/lib/clinic/scannable";
import { chooseBatch, loadMyOpd, loadToday } from "../_clinic/bridge";
import { askRoundChange, loadMyRound, saveChatLink, saveRoundPref, withdrawRoundChange } from "../_clinic/round-bridge";
import { askFixedDay, loadMyTeam, withdrawFixedDay } from "../_clinic/team-bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { getSession } from "@/lib/auth/session";
import { finishMyPaper, myOpdCases, myOpdPlan, myPaperLink, myVisits, removeMyAwayStretch, saveMyAvailability, saveMyAwayStretch, sendMyVisit, startMyPaper, startMyVisit, takeBackMyPaper, tellAdminOpdProblem } from "./actions";
import { saveInterest } from "./extras-actions";

export const metadata: Metadata = { title: "My OPD" };
export const dynamic = "force-dynamic";

type OpdView = "plan" | "availability" | "papers";

const VIEWS: { id: OpdView; label: string; href: string }[] = [
  { id: "plan", label: "My days", href: "/opd?view=plan" },
  { id: "availability", label: "My answers", href: "/opd?view=availability" },
  { id: "papers", label: "My cases", href: "/opd?view=papers" },
];

/** The one of the three views, from the `view` query param. Anything else is `plan`. */
function viewParam(v: string | string[] | undefined): OpdView {
  const raw = Array.isArray(v) ? v[0] : v;
  return raw === "availability" || raw === "papers" ? raw : "plan";
}

/**
 * OPD in three views:
 *   My days        my OPD days, case progress and next visit
 *   My answers     the OPD form, my preference, my team and asking for a change
 *   My cases       each OPD day's cases and one PDF, sent together; papers for cases done offline
 * A compact summary (next visit, case progress, one action) stays on top of all three.
 * Before rounds are switched on, or with no round, each view is exactly as before.
 */
export default async function OpdPage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const [sp, session] = await Promise.all([searchParams, getSession()]);
  const view = viewParam(sp.view);
  const [res, team, mine, planRes, casesRes, todayRes, visitsRes] = await Promise.all([
    loadMyOpd(),
    loadMyTeam(),
    loadMyRound().catch(() => null),
    // The planned days and case papers (after the OPD planning update; before it, or on any error, left out).
    myOpdPlan().catch(() => null),
    myOpdCases().catch(() => null),
    // Only to know whether there is a class to scan today (OPD itself is never scanned).
    loadToday().catch(() => null),
    myVisits().catch(() => null),
  ]);
  // Hidden only when today is known to be OPD only; a failed read keeps it, as on the other pages.
  const scan = offerScan(todayRes?.ok ? todayRes.data : null);
  const plan = planRes?.ok ? planRes.data : null;
  const visits = visitsRes?.ok && visitsRes.data.ready ? visitsRes.data : null;
  // Papers are asked one by one only for cases done offline; an OPD day has one PDF (VisitSend).
  const offline = casesRes?.ok ? { ...casesRes.data, cases: casesRes.data.cases.filter((c) => c.source !== "opd") } : null;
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
  // The one action worth pulling out of the summary: an OPD day still to send, or sent back.
  const toSend = visits?.visits.filter((v) => v.canSend && (v.state === "to_send" || v.state === "sent_back")).length ?? 0;
  const primaryAction = toSend && view !== "papers" ? { href: "/opd?view=papers", label: "Send my cases" } : undefined;

  return (
    <PageFrame title="My OPD">
      <OpdQuickActions papers={Boolean(visits)} scan={scan} />
      {plan ? <OpdPlanCard plan={plan} onFillIn="/opd?view=availability" cases upcoming={!res.ok} action={primaryAction} /> : null}
      <TabRow label="OPD" tabs={VIEWS} current={view} />

      {view === "plan" ? (
        <>
          {plan?.schedule?.length ? <OpdScheduleCalendar days={plan.schedule} /> : null}
          {res.ok ? (
            <OpdPanel
              count={!plan}
              data={res.data}
              actions={{ chooseBatch }}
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
              draftKey={"profile" in session ? `opd:${session.profile.id}` : null}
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
        <div id="case-papers" className="flex min-w-0 scroll-mt-24 flex-col gap-[var(--ds-section)]">
          {res.ok ? <CaseCount data={res.data} /> : null}
          {visits ? <VisitSend data={visits} actions={{ start: startMyVisit, send: sendMyVisit, link: myPaperLink }} /> : <p className="type-small text-muted-foreground">Sending cases is not switched on yet.</p>}
          {offline?.cases.length ? (
            <CasePapers data={offline} actions={{ start: startMyPaper, finish: finishMyPaper, link: myPaperLink, takeBack: takeBackMyPaper }} />
          ) : null}
        </div>
      ) : null}
    </PageFrame>
  );
}
