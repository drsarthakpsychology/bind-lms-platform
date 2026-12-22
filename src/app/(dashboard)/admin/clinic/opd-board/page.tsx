import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { CohortSwitcher } from "@/components/admin/cohort-switcher";
import { pickCohort, COHORT_COOKIE } from "@/lib/admin/cohort-cookie";
import { appUrl } from "@/lib/app-url";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import {
  opdAddAwayRange,
  opdApplyRun,
  opdBoard,
  opdDayAction,
  opdDiscardRun,
  opdHistory,
  opdLinkPair,
  opdPatchAwayRange,
  opdPatchStudent,
  opdPlanNow,
  opdRemoveAwayRange,
  opdSaveRules,
  opdSaveStartRules,
  opdUnlinkPair,
  opdWhy,
  opdClearAllPrefs,
  opdUndoClearPrefs,
  opdCohorts,
  opdPrefsCount,
  opdSetList,
} from "@/lib/clinic/engine/actions";
import { localDate } from "@/lib/clinic/time";
import { AdminPage, Empty, LoadError, Notice } from "../../_v2/kit";
import { OpdSteps } from "../_ui/opd-steps";
import type { OpdPlace } from "../_ui/opd-steps-logic";
import { BoardEmails } from "../_ui/board-emails";
import { ChoicesLock } from "../_ui/choices-lock";
import { FilledNotListed, OpdListPanel } from "../_ui/board-list";
import { prefsSummaryLine } from "../_ui/opd-list-logic";
import { casesUnsetLine } from "../_ui/opd-logic";
import { loadQuotas } from "../../../_clinic/bridge";
import { DB_MISSING, NOT_SET_UP, NOT_SET_UP_LINE } from "../_ui/board-logic";
import { BoardSettings } from "../_ui/board-settings";
import { BoardView } from "../_ui/board-view";
import { BoardWeek } from "../_ui/board-week";
import { BoardFreeSlots } from "../_ui/board-free-slots";
import { BoardExtras } from "../_ui/board-extras";
import { opdAddOfflineCases, opdEmailStudents, opdEmails, opdFreeSlots, opdSaveEmails, opdStudentDetail, opdWeek } from "./actions";
import { extrasAllocate, extrasCreate, extrasDecide, extrasList, extrasPatch, extrasRelease } from "./extras-actions";
import type { ExtrasActions } from "../_ui/board-actions";

export const dynamic = "force-dynamic";

const todayInIndia = () => localDate(Date.now());
export const metadata = { title: "OPD" };

type View = "list" | "students" | "week" | "free" | "rules" | "emails" | "extras";
const VIEWS: View[] = ["list", "students", "week", "free", "rules", "emails", "extras"];
/** Where each view sits in the OPD steps (src/app/(dashboard)/admin/clinic/_ui/opd-steps-logic.ts). */
const PLACE: Record<View, OpdPlace> = { list: "list", students: "students", week: "week", free: "free", rules: "numbers", emails: "emails", extras: "extras" };

/** The server actions of the Extra days tab (src/app/(dashboard)/admin/clinic/opd-board/extras-actions.ts). */
const EXTRAS: ExtrasActions = { list: extrasList, create: extrasCreate, patch: extrasPatch, allocate: extrasAllocate, release: extrasRelease, decide: extrasDecide };

/**
 * OPD, one cohort at a time, inside the OPD steps: the OPD list, its dates and
 * the last day to change answers (step 1), the numbers and start days (step 1),
 * the reminder emails (step 2), the students and travel partners (step 3) and
 * a calm week of sessions and seats (step 4). Any admin reads; the Super Admin changes. Before the
 * OPD planning database update it says so calmly and nothing else.
 */
export default async function OpdBoardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : null);
  const remembered = (await cookies()).get(COHORT_COOKIE)?.value ?? null;
  const cohort = pickCohort(one("cohort"), remembered);
  const view: View = VIEWS.includes(one("view") as View) ? (one("view") as View) : "students";

  const board = await opdBoard(cohort ?? null);
  if (!board.ok) {
    // Before a cohort has OPD planning the Super Admin can still paste its OPD list (that sets it up with the planner off).
    const first = board.code === "unavailable" && isSuperAdmin(me) ? await opdCohorts(cohort ?? null) : null;
    return (
      <AdminPage title="OPD">
        {board.code === "unavailable" ? (
          <>
            <NotSetUp error={board.error} />
            {first?.ok && first.data.cohortId ? <FirstList cohorts={first.data.cohorts} cohortId={first.data.cohortId} /> : null}
          </>
        ) : board.code === "not_found" ? (
          <Empty>Make a cohort first. Then its students show here.</Empty>
        ) : (
          <LoadError what="the OPD planner" href="/admin/clinic/opd-board" />
        )}
      </AdminPage>
    );
  }
  const b = board.data;
  const today = todayInIndia();
  const superAdmin = isSuperAdmin(me);
  // The planner's own website actions are Super Admin only; staff with a grant change things in the app.
  const write = superAdmin && b.canWrite;

  return (
    <AdminPage
      title="OPD"
      lead={b.readOnly ? "Batch ended. View only." : undefined}
      actions={<CohortSwitcher cohorts={b.cohorts} current={b.cohortId} href={`/admin/clinic/opd-board?cohort={cohort}${view === "students" ? "" : `&view=${view}`}`} />}
    >
      <OpdSteps cohortId={b.cohortId} here={PLACE[view]} />
      <CasesWarning cohortId={b.cohortId} />
      {view === "list" && b.prefsCount && b.prefsCount.onList > 0 ? (
        <p className="type-small type-num text-muted-foreground" data-testid="opd-prefs-count">
          OPD preferences. {prefsSummaryLine(b.prefsCount)}
        </p>
      ) : null}
      {view === "list" && write ? <FilledNotListed cohortId={b.cohortId} rows={b.rows} setList={opdSetList} /> : null}
      {view === "list" && superAdmin && !b.readOnly ? <ListPart cohortId={b.cohortId} cohortName={b.cohorts.find((c) => c.id === b.cohortId)?.name ?? "this cohort"} /> : null}
      {view === "list" && (!superAdmin || b.readOnly) ? <Empty>Only the Super Admin changes the OPD list.</Empty> : null}
      {/* The last day students can change their answers: here with the OPD dates (step 1), its one place. */}
      {view === "list" && "choicesLockOn" in b.rules ? <ChoicesLock cohortId={b.cohortId} value={b.rules.choicesLockOn ?? null} at={"choicesLockAt" in b.rules ? b.rules.choicesLockAt ?? null : null} save={opdSaveRules} canWrite={write} /> : null}
      {view === "students" ? (
        <BoardView
          board={b}
          today={today}
          canWrite={write}
          initial={{ query: one("q"), chip: one("show") }}
          actions={{
            planNow: opdPlanNow,
            applyRun: opdApplyRun,
            discardRun: opdDiscardRun,
            dayAction: opdDayAction,
            patchStudent: opdPatchStudent,
            why: opdWhy,
            history: opdHistory,
            detail: opdStudentDetail,
            addOffline: opdAddOfflineCases,
            addRange: opdAddAwayRange,
            patchRange: opdPatchAwayRange,
            removeRange: opdRemoveAwayRange,
            linkPair: opdLinkPair,
            unlinkPair: opdUnlinkPair,
          }}
        />
      ) : null}
      {view === "week" ? <WeekPart cohortId={b.cohortId} week={one("week")} /> : null}
      {view === "free" ? <FreeSlotsPart cohortId={b.cohortId} version={b.rules.version} write={write} /> : null}
      {view === "rules" ? <BoardSettings cohortId={b.cohortId} rules={b.rules} write={write} actions={{ saveRules: opdSaveRules, saveStartRules: opdSaveStartRules }} /> : null}
      {view === "emails" ? <EmailsPart cohortId={b.cohortId} readOnly={b.readOnly} /> : null}
      {view === "extras" ? <ExtrasPart cohortId={b.cohortId} canWrite={!b.readOnly} /> : null}
    </AdminPage>
  );
}

async function ExtrasPart({ cohortId, canWrite }: { cohortId: string; canWrite: boolean }) {
  const r = await extrasList(cohortId);
  if (!r.ok) return <LoadError what="the extra days" />;
  return <BoardExtras cohortId={cohortId} data={r.data} canWrite={canWrite} actions={EXTRAS} />;
}

async function WeekPart({ cohortId, week }: { cohortId: string; week: string | null }) {
  const w = await opdWeek(cohortId, week);
  if (!w.ok) return w.code === "unavailable" ? <NotSetUp error={w.error} /> : <LoadError what="the week" />;
  return <BoardWeek week={w.data} hrefFor={(monday) => `/admin/clinic/opd-board?cohort=${cohortId}&view=week${monday ? `&week=${monday}` : ""}`} />;
}

async function FreeSlotsPart({ cohortId, version, write }: { cohortId: string; version: number; write: boolean }) {
  const r = await opdFreeSlots(cohortId);
  if (!r.ok) return r.code === "unavailable" ? <NotSetUp error={r.error} /> : <LoadError what="the free seats" />;
  return <BoardFreeSlots data={r.data} cohortId={cohortId} version={version} write={write} dayAction={opdDayAction} />;
}

async function EmailsPart({ cohortId, readOnly }: { cohortId: string; readOnly: boolean }) {
  const r = await opdEmails(cohortId);
  if (!r.ok) {
    if (r.code === "unavailable") return <NotSetUp error={r.error} />;
    if (r.code === "forbidden") return <Notice>Only the Super Admin, or staff given the settings permission, can see and change reminder emails.</Notice>;
    return <LoadError what="the reminder emails" />;
  }
  const people = await opdEmailStudents(cohortId);
  return <BoardEmails data={r.data} write={!readOnly} actions={{ save: opdSaveEmails }} link={`${appUrl()}/opd`} students={people.ok ? people.data : []} />;
}

async function ListPart({ cohortId, cohortName }: { cohortId: string; cohortName: string }) {
  const sum = await opdPrefsCount(cohortId);
  return <OpdListPanel cohortId={cohortId} cohortName={sum.ok ? sum.data.cohortName : cohortName} summary={sum.ok ? sum.data : null} actions={{ setList: opdSetList, clearAll: opdClearAllPrefs, undoClear: opdUndoClearPrefs, saveDates: opdSaveRules }} />;
}

/** Before a cohort has OPD planning: the Super Admin can still paste the OPD list (that sets the cohort up with the planner off). */
function FirstList({ cohorts, cohortId }: { cohorts: { id: string; name: string }[]; cohortId: string }) {
  const name = cohorts.find((x) => x.id === cohortId)?.name ?? "this cohort";
  return (
    <div className="flex min-w-0 flex-col gap-4 pt-4">
      <CohortSwitcher cohorts={cohorts} current={cohortId} href="/admin/clinic/opd-board?cohort={cohort}" />
      <OpdListPanel cohortId={cohortId} cohortName={name} summary={null} actions={{ setList: opdSetList }} />
    </div>
  );
}

/** "Database update" words only when the database step really is missing; otherwise the server's own plain reason. */
function NotSetUp({ error }: { error?: string }) {
  const db = !error || DB_MISSING.test(error);
  return (
    <div className="flex min-w-0 flex-col gap-1 border-y border-[var(--ds-hairline)] py-6" data-testid="opd-not-set-up">
      <p className="type-body font-semibold">{db ? `${NOT_SET_UP}.` : error}</p>
      {db ? <p className="max-w-[60ch] type-small text-muted-foreground">{NOT_SET_UP_LINE}</p> : null}
    </div>
  );
}

/** "Set cases per student, or nobody gets OPD days" (owner, 20 Dec 2026), with a link to step 3. Quiet when it cannot be read. */
async function CasesWarning({ cohortId }: { cohortId: string }) {
  const q = await loadQuotas(cohortId).catch(() => null);
  const line = q?.ok ? casesUnsetLine(q.data.rows) : null;
  if (!line) return null;
  return (
    <Notice>
      {line}{" "}
      <Link className="font-semibold text-link underline-offset-4 hover:underline" href={`/admin/clinic/opd?part=cases&cohort=${cohortId}`}>
        Set cases
      </Link>
    </Notice>
  );
}
