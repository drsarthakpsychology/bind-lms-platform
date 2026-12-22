import Link from "next/link";
import { redirect } from "next/navigation";

import type { ClinicRoundAdmin } from "@/lib/app-api/contract";
import type { Res } from "@/components/clinic/result";
import type { ClinicDayRequestQueue } from "@/lib/app-api/contract";
import { loadOverview } from "../../../_clinic/bridge";
import { loadTeams } from "../../../_clinic/team-bridge";
import {
  decideRoundChange,
  editLiveRound,
  editRoundPreview,
  loadChangeRequests,
  loadRoundAdmin,
  loadRoundPreview,
  loadVisitChoices,
  makeRound,
  openRound,
  patchRound,
  publishRound,
  remindRound,
} from "../../../_clinic/round-bridge";
import { opdRules, opdSaveRules } from "@/lib/clinic/engine/actions";
import { AdminPage, Empty, link } from "../../_v2/kit";
import { UndoPublish } from "../_ui/undo-publish";
import { OpdSteps } from "../_ui/opd-steps";
import type { OpdPlace } from "../_ui/opd-steps-logic";
import { ClinicLoadError } from "../_ui/load-error";
import { CohortSwitch } from "../_ui/overview";
import { clinicAdmin } from "../_ui/page-bits";
import { FromListStart, PrefsTab, RoundNotReady, type OpdDatesFromStep1 } from "../_ui/round";
import { RoundLeads } from "../_ui/round-leads";
import { ROUND_TABS, defaultTab, opdDatesOf, periodWords, type RoundTab } from "../_ui/round-logic";
import { RoundMake } from "../_ui/round-make";
import { RoundPreview, type PreviewActions } from "../_ui/round-preview";
import { DayRequestQueue } from "../_ui/team-schedule";

export const dynamic = "force-dynamic";
export const metadata = { title: "OPD" };

/** Where each view sits in the OPD steps. */
const PLACE: Record<RoundTab, OpdPlace> = { prefs: "answers", leads: "leads", make: "make", preview: "preview", published: "published", requests: "changes" };

const previewActions: PreviewActions = { edit: editRoundPreview, make: makeRound, publish: publishRound, live: editLiveRound, visitChoices: loadVisitChoices };

/**
 * OPD schedule (admin): students say morning or evening, the days that suit
 * them and the dates they cannot come; the admin picks leads, makes a
 * schedule, checks the preview, publishes, and decides change requests.
 * Nothing goes live before Publish. View-only admins see every step, no buttons.
 */
export default async function OpdSchedulePage({ searchParams }: { searchParams: Promise<{ cohort?: string; view?: string; status?: string; undo?: string }> }) {
  const sp = await searchParams;
  const { canWrite, cohort } = await clinicAdmin(Promise.resolve(sp));
  const ov = await loadOverview(cohort);
  if (!ov.ok || !ov.data.cohortId) {
    return <AdminPage title="OPD">{ov.ok ? <p className="type-small text-muted-foreground">Make a cohort first.</p> : <ClinicLoadError res={ov} what="the OPD schedule" />}</AdminPage>;
  }
  const cohortId = ov.data.cohortId;
  // Change requests are answered on the one Requests page.
  if (sp.view === "requests") redirect(`/admin/clinic/requests?cohort=${cohortId}#opd`);
  const [res, waiting, rules] = await Promise.all([loadRoundAdmin(cohortId), loadChangeRequests(cohortId, "pending"), opdRules(cohortId).catch(() => null)]);
  // The OPD dates live in step 1 only; opening a round uses them (an older server without them keeps the round's own pickers).
  const opdDates = opdDatesOf(rules, res.ok ? res.data.round : null, cohortId);
  const plannerOn = rules?.ok ? rules.data.mode !== "off" : false;
  const switcher = (view: string) => <CohortSwitch cohorts={ov.data.cohorts} current={cohortId} hrefFor={(id) => `/admin/clinic/schedule?view=${view}&cohort=${id}`} />;
  if (!res.ok || !res.data.ready) {
    return (
      <AdminPage title="OPD" actions={switcher("prefs")}>
        <OpdSteps cohortId={cohortId} here={PLACE[ROUND_TABS.some((t) => t.id === sp.view) ? (sp.view as RoundTab) : "prefs"]} />
        {res.ok || res.code === "unavailable" ? <RoundNotReady /> : <ClinicLoadError res={res} what="the OPD schedule" />}
      </AdminPage>
    );
  }
  const a = res.data;
  const write = canWrite && a.canWrite;
  const view: RoundTab = ROUND_TABS.some((t) => t.id === sp.view) ? (sp.view as RoundTab) : defaultTab(a);
  const href = (v: string, extra = "") => `/admin/clinic/schedule?view=${v}&cohort=${cohortId}${extra}`;
  const r = a.round;
  const lead = r && r.status !== "cancelled" ? `${periodWords(r.startDate, r.endDate)}. ${statusWords(a)}` : undefined;

  return (
    <AdminPage title="OPD" lead={lead} actions={switcher(view)}>
      <OpdSteps cohortId={cohortId} here={PLACE[view]} />
      {view === "prefs" ? <PrefsTab data={a} actions={{ open: openRound, patch: patchRound, remind: remindRound }} canWrite={write} opdDates={opdDates} /> : null}
      {(view === "leads" || view === "make" || view === "preview") && (!r || r.status === "cancelled") ? <FromListStart data={a} open={openRound} canWrite={write} opdDates={opdDates} /> : null}
      {view === "leads" ? <RoundLeads key={(r?.leadIds ?? []).join()} data={a} patch={patchRound} canWrite={write} /> : null}
      {view === "make" ? <RoundMake data={a} make={makeRound} canWrite={write} previewHref={href("preview")} nextHref={href("prefs")} plannerOn={plannerOn} switchOff={opdSaveRules} /> : null}
      {view === "preview" ? <PreviewBody a={a} canWrite={write} publishedHref={href("published")} /> : null}
      {view === "published" && write && sp.undo && r?.status === "published" ? <UndoPublish roundId={r.id} until={sp.undo} patch={patchRound} previewHref={href("preview")} /> : null}
      {view === "published" ? <PublishedBody a={a} canWrite={write} /> : null}
      {view === "requests" ? <RequestsBody cohortId={cohortId} status={sp.status === "all" ? "all" : "pending"} waiting={waiting} canWrite={write} href={href} /> : null}
    </AdminPage>
  );
}

function statusWords(a: ClinicRoundAdmin): string {
  const r = a.round!;
  if (r.status === "collecting" && r.open) return "Taking answers.";
  if (r.status === "collecting" || r.status === "closed") return "Answers are closed.";
  if (r.status === "draft" || r.status === "publishing") return "A preview is ready. Nothing is published yet.";
  return "Published.";
}

/** The newest published round: the current one, or the last one while the next period takes answers. */
function publishedId(a: ClinicRoundAdmin): string | null {
  if (a.round?.status === "published") return a.round.id;
  return a.history[0]?.id ?? null;
}

async function PreviewBody({ a, canWrite, publishedHref }: { a: ClinicRoundAdmin; canWrite: boolean; publishedHref: string }) {
  const r = a.round;
  if (!r || r.status === "cancelled") return null;
  if (r.status === "published") {
    return (
      <Empty>
        The schedule is published.{" "}
        <Link className={link} href={publishedHref}>
          See it in Published
        </Link>
        .
      </Empty>
    );
  }
  const p = await loadRoundPreview(r.id);
  return p.ok ? <RoundPreview admin={a} preview={p.data} actions={previewActions} canWrite={canWrite} publishedHref={publishedHref} /> : <ClinicLoadError res={p} what="the preview" />;
}

async function PublishedBody({ a, canWrite }: { a: ClinicRoundAdmin; canWrite: boolean }) {
  const id = publishedId(a);
  if (!id) return <Empty>Nothing is published yet.</Empty>;
  const p = await loadRoundPreview(id);
  return p.ok ? <RoundPreview admin={a} preview={p.data} actions={previewActions} canWrite={canWrite} publishedHref="" /> : <ClinicLoadError res={p} what="the published schedule" />;
}

async function RequestsBody({ cohortId, status, waiting, canWrite, href }: { cohortId: string; status: "pending" | "all"; waiting: Res<ClinicDayRequestQueue>; canWrite: boolean; href: (v: string, extra?: string) => string }) {
  // Live teams (for a time of day change) come from the teams list, not the whole schedule.
  const [res, live] = await Promise.all([status === "pending" ? Promise.resolve(waiting) : loadChangeRequests(cohortId, status), loadTeams(cohortId)]);
  const teams = live.ok && live.data.ready ? live.data.teams.map((t) => ({ id: t.id, name: t.name, batch: t.batch, size: t.members.length })) : [];
  return (
    <>
      <p className="type-small">
        <Link className={link} href={href("requests", status === "all" ? "" : "&status=all")}>
          {status === "all" ? "Show waiting only" : "Show all"}
        </Link>
      </p>
      {res.ok ? <DayRequestQueue data={res.data} decide={decideRoundChange} canWrite={canWrite} label="Change requests" notReady="Change requests are not switched on yet. They start once the OPD preferences database update is run." teams={teams} /> : <ClinicLoadError res={res} what="the change requests" />}
    </>
  );
}
