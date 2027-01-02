import type { Metadata } from "next";

import { Bus, ChevronDown, ClipboardCheck, FileUp } from "lucide-react";

import { PageFrame, Row, RowList } from "@/components/ds";
import { CasePapers } from "@/components/clinic/case-papers";
import { VisitSend } from "@/components/clinic/visit-send";
import { OpdDayCard, opdDayData, withReach } from "@/components/clinic/opd-day-card";
import { casesText, OpdPlanCard } from "@/components/clinic/opd-plan-card";
import { TellAdmin } from "@/components/clinic/tell-admin";
import { OpdScheduleCalendar } from "@/components/clinic/opd-schedule-calendar";
import { AskChange } from "@/components/clinic/change-request";
import { MySchedule } from "@/components/clinic/my-schedule";
import { OpdForm } from "@/components/clinic/opd-form";
import { WhatIsOpd } from "@/components/clinic/what-is-opd";
import { CaseCount, OpdPanel } from "@/components/clinic/opd-panel";
import { MyPreference } from "@/components/clinic/pref-form";
import { OpdPlanColumns } from "@/components/clinic/opd-plan-columns";
import { OpdExtras } from "@/components/clinic/opd-extras";
import { notInSchedule, prefState } from "@/components/clinic/round-format";
import { TeamPanel } from "@/components/clinic/team-panel";
import { nowMs } from "@/lib/crm/stages";
import { chooseBatch, loadMyOpd, loadMyOpdDay } from "../_clinic/bridge";
import { askRoundChange, loadMyRound, saveChatLink, saveRoundPref, withdrawRoundChange } from "../_clinic/round-bridge";
import { askFixedDay, loadMyTeam, withdrawFixedDay } from "../_clinic/team-bridge";
import { ClinicNotReady } from "../_clinic/not-ready";
import { getSession } from "@/lib/auth/session";
import { finishMyPaper, myOpdCases, myOpdPlan, myPaperLink, myVisits, removeMyAwayStretch, saveMyAvailability, saveMyAwayStretch, sendMyNoCase, sendMyVisit, startMyPaper, startMyVisit, takeBackMyNoCase, takeBackMyPaper, tellAdminOpdProblem } from "./actions";
import { saveInterest } from "./extras-actions";

export const metadata: Metadata = { title: "My OPD days" };
export const dynamic = "force-dynamic";

type OpdView = "plan" | "availability" | "papers";
const TITLE: Record<OpdView, string> = { plan: "My OPD days", availability: "My OPD answers", papers: "My cases" };

/** Something worth keeping but not worth reading each time: one closed line. */
function Closed({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group/closed min-w-0">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 type-body font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown aria-hidden className="size-4 transition-transform group-open/closed:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="min-w-0 pt-2">{children}</div>
    </details>
  );
}

/** The one of the three views, from the `view` query param. Anything else is `plan`. */
function viewParam(v: string | string[] | undefined): OpdView {
  const raw = Array.isArray(v) ? v[0] : v;
  return raw === "availability" || raw === "papers" ? raw : "plan";
}

/**
 * My OPD days: the day that matters now on one card with its one button, then
 * my other days. Behind plain rows: My cases (send, and what I sent), My OPD
 * answers (the form), travel. Each of those is its own page with a way back,
 * so this page says every thing once.
 */
export default async function OpdPage({ searchParams }: { searchParams: Promise<{ view?: string | string[]; day?: string | string[] }> }) {
  const [sp, session] = await Promise.all([searchParams, getSession()]);
  const view = viewParam(sp.view);
  const [res, team, mine, planRes, casesRes, visitsRes] = await Promise.all([
    loadMyOpd(),
    loadMyTeam(),
    loadMyRound().catch(() => null),
    // The planned days and case papers (after the OPD planning update; before it, or on any error, left out).
    myOpdPlan().catch(() => null),
    myOpdCases().catch(() => null),
    myVisits().catch(() => null),
  ]);
  const plan = planRes?.ok ? planRes.data : null;
  const visits = visitsRes?.ok && visitsRes.data.ready ? visitsRes.data : null;
  // Papers are asked one by one only for cases done offline; an OPD day sends its PDFs together (VisitSend).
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
  const day = res.ok ? await withReach(opdDayData(res.data.visits, nowMs()), loadMyOpdDay) : null;
  const openDay = Array.isArray(sp.day) ? sp.day[0] : sp.day;

  return (
    <PageFrame title={TITLE[view]} width={view === "plan" ? "default" : "reading"} back={view === "plan" ? { href: "/clinic", label: "Clinic" } : { href: "/opd", label: TITLE.plan }}>
      <WhatIsOpd />

      {view === "plan" ? (
        <>
          <OpdPlanColumns
            card={
              day ? (
                <div className="flex min-w-0 flex-col gap-2">
                  <OpdDayCard as="section" d={day} />
                  {day.travel.length ? <TellAdmin send={tellAdminOpdProblem} words="Not right? Tell the admin" /> : null}
                </div>
              ) : plan ? (
                <OpdPlanCard plan={{ ...plan, updates: [] }} onFillIn="/opd?view=availability" cases={false} upcoming={!res.ok} />
              ) : null
            }
            links={
              <RowList>
                <Row href="/opd?view=papers" icon={<FileUp />} title="My cases" meta={plan ? casesText(plan.cases) : res.ok ? `${res.data.quota.done} of ${res.data.quota.total} cases done` : undefined} />
                {showForm || form || published || t ? <Row href="/opd?view=availability" icon={<ClipboardCheck />} title="My OPD answers" /> : null}
                <Row href="/clinic/travel" icon={<Bus />} title="Travel" />
              </RowList>
            }
          >
            {res.ok ? (
              <OpdPanel
                count={false}
                shown={day?.id}
                data={res.data}
                actions={{ chooseBatch }}
                times={r?.round?.times ?? (team.ok ? team.data.times : undefined)}
                teamMode={published || Boolean(t?.team)}
                round={r ? (absent ? "absent" : published ? "published" : "waiting") : null}
              />
            ) : (
              <ClinicNotReady error={res.error} />
            )}
            {plan?.updates.length ? (
              <Closed title="Changes to my days">
                <ul className="flex min-w-0 flex-col gap-1">
                  {plan.updates.slice(0, 5).map((u) => (
                    <li key={u.id} className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                      {u.text}
                    </li>
                  ))}
                </ul>
              </Closed>
            ) : null}
            {plan?.schedule?.length ? (
              <Closed title="See my days in a calendar">
                <OpdScheduleCalendar days={plan.schedule} />
              </Closed>
            ) : null}
          </OpdPlanColumns>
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
          {visits ? <VisitSend key={openDay} day={openDay} data={visits} actions={{ start: startMyVisit, send: sendMyVisit, link: myPaperLink, noCase: sendMyNoCase, takeBackNoCase: takeBackMyNoCase }} /> : <p className="type-small text-muted-foreground">Sending cases is not switched on yet.</p>}
          {offline?.cases.length ? (
            <CasePapers data={offline} actions={{ start: startMyPaper, finish: finishMyPaper, link: myPaperLink, takeBack: takeBackMyPaper }} />
          ) : null}
        </div>
      ) : null}
    </PageFrame>
  );
}
