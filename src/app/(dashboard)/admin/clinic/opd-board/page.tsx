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
  opdCohorts,
  opdPrefsCount,
  opdSetList,
} from "@/lib/clinic/engine/actions";
import { localDate } from "@/lib/clinic/time";
import { AdminPage, Empty, LoadError, Notice, ViewTabs, btn } from "../../_v2/kit";
import { BoardEmails } from "../_ui/board-emails";
import { FilledNotListed, OpdListPanel } from "../_ui/board-list";
import { prefsSummaryLine } from "../_ui/opd-list-logic";
import { NOT_SET_UP, NOT_SET_UP_LINE } from "../_ui/board-logic";
import { BoardSettings } from "../_ui/board-settings";
import { BoardView } from "../_ui/board-view";
import { BoardWeek } from "../_ui/board-week";
import { opdAddOfflineCases, opdEmailStudents, opdEmails, opdSaveEmails, opdStudentDetail, opdWeek } from "./actions";

export const dynamic = "force-dynamic";

const todayInIndia = () => localDate(Date.now());
export const metadata = { title: "OPD planner" };

type View = "students" | "week" | "rules" | "emails";
const VIEWS: { id: View; label: string }[] = [
  { id: "students", label: "Students" },
  { id: "week", label: "Week" },
  { id: "rules", label: "Settings" },
  { id: "emails", label: "Reminder emails" },
];

/**
 * OPD planner, one cohort at a time: the students and their days (the heart),
 * a calm week of sessions and seats, the planner settings and start dates, and
 * the reminder emails. Any admin reads; the Super Admin changes. Before the
 * OPD planning database update it says so calmly and nothing else.
 */
export default async function OpdBoardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : null);
  const remembered = (await cookies()).get(COHORT_COOKIE)?.value ?? null;
  const cohort = pickCohort(one("cohort"), remembered);
  const view: View = VIEWS.some((v) => v.id === one("view")) ? (one("view") as View) : "students";

  const board = await opdBoard(cohort ?? null);
  if (!board.ok) {
    // Before a cohort has OPD planning the Super Admin can still paste its OPD list (that sets it up with the planner off).
    const first = board.code === "unavailable" && isSuperAdmin(me) ? await opdCohorts(cohort ?? null) : null;
    return (
      <AdminPage title="OPD planner">
        {board.code === "unavailable" ? (
          <>
            <NotSetUp />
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
  const base = (v: View, extra = "") => `/admin/clinic/opd-board?cohort=${b.cohortId}${v === "students" ? "" : `&view=${v}`}${extra}`;
  const superAdmin = isSuperAdmin(me);
  // The planner's own website actions are Super Admin only; staff with a grant change things in the app.
  const write = superAdmin && b.canWrite;

  return (
    <AdminPage
      title="OPD planner"
      lead={b.readOnly ? "Completed cohort. View only." : undefined}
      actions={
        <>
          <CohortSwitcher cohorts={b.cohorts} current={b.cohortId} href={`/admin/clinic/opd-board?cohort={cohort}${view === "students" ? "" : `&view=${view}`}`} />
          <Link href={`/admin/clinic/opd-board/papers?cohort=${b.cohortId}`} className={btn.quiet}>
            Case papers
            {b.counts.papers_review ? <span className="type-num text-muted-foreground">{b.counts.papers_review}</span> : null}
          </Link>
        </>
      }
    >
      <ViewTabs label="OPD planner" current={view} tabs={VIEWS.map((v) => ({ id: v.id, label: v.label, href: base(v.id) }))} />
      {view === "students" && b.prefsCount && b.prefsCount.onList > 0 ? (
        <p className="type-small type-num text-muted-foreground" data-testid="opd-prefs-count">
          OPD preferences. {prefsSummaryLine(b.prefsCount)}
        </p>
      ) : null}
      {view === "students" && write ? <FilledNotListed cohortId={b.cohortId} rows={b.rows} setList={opdSetList} /> : null}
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
      {view === "rules" ? <BoardSettings cohortId={b.cohortId} rules={b.rules} write={write} actions={{ saveRules: opdSaveRules, saveStartRules: opdSaveStartRules }} /> : null}
      {view === "rules" && superAdmin && !b.readOnly ? <ListPart cohortId={b.cohortId} cohortName={b.cohorts.find((c) => c.id === b.cohortId)?.name ?? "this cohort"} /> : null}
      {view === "emails" ? <EmailsPart cohortId={b.cohortId} readOnly={b.readOnly} /> : null}
    </AdminPage>
  );
}

async function WeekPart({ cohortId, week }: { cohortId: string; week: string | null }) {
  const w = await opdWeek(cohortId, week);
  if (!w.ok) return w.code === "unavailable" ? <NotSetUp /> : <LoadError what="the week" />;
  return <BoardWeek week={w.data} hrefFor={(monday) => `/admin/clinic/opd-board?cohort=${cohortId}&view=week${monday ? `&week=${monday}` : ""}`} />;
}

async function EmailsPart({ cohortId, readOnly }: { cohortId: string; readOnly: boolean }) {
  const r = await opdEmails(cohortId);
  if (!r.ok) {
    if (r.code === "unavailable") return <NotSetUp />;
    if (r.code === "forbidden") return <Notice>Only the Super Admin, or staff given the settings permission, can see and change reminder emails.</Notice>;
    return <LoadError what="the reminder emails" />;
  }
  const people = await opdEmailStudents(cohortId);
  return <BoardEmails data={r.data} write={!readOnly} actions={{ save: opdSaveEmails }} link={`${appUrl()}/opd`} students={people.ok ? people.data : []} />;
}

async function ListPart({ cohortId, cohortName }: { cohortId: string; cohortName: string }) {
  const sum = await opdPrefsCount(cohortId);
  return <OpdListPanel cohortId={cohortId} cohortName={sum.ok ? sum.data.cohortName : cohortName} summary={sum.ok ? sum.data : null} actions={{ setList: opdSetList, clearAll: opdClearAllPrefs }} />;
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

function NotSetUp() {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-y border-[var(--ds-hairline)] py-6">
      <p className="type-body font-semibold">{NOT_SET_UP}.</p>
      <p className="max-w-[60ch] type-small text-muted-foreground">{NOT_SET_UP_LINE}</p>
    </div>
  );
}
