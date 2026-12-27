import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { CohortSwitcher } from "@/components/admin/cohort-switcher";
import { COHORT_COOKIE, pickCohort } from "@/lib/admin/cohort-cookie";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { seenCohorts } from "@/lib/clinic/data";
import { clinicDb } from "@/lib/clinic/db";
import { localDate } from "@/lib/clinic/time";
import { AdminPage, Empty, LoadError, More, Notice } from "../../../_v2/kit";
import { NOT_SET_UP } from "../../_ui/board-logic";
import { OpdSteps } from "../../_ui/opd-steps";
import { filterFrom } from "../../_ui/papers-logic";
import { PaperReview, PapersList, RemoveOldPapers } from "../../_ui/papers-review";
import { OpdSessions } from "../../_ui/opd-sessions-list";
import { VisitCases } from "../../_ui/visit-cases";
import { opdAddOfflineCases, opdCasesOf, opdDecideVisit, opdOldPapers, opdPaperLink, opdPapers, opdRelinkPaper, opdRemoveOldPapers, opdReviewPaper, opdVisitCases } from "../actions";

export const dynamic = "force-dynamic";

const todayInIndia = () => localDate(Date.now());
export const metadata = { title: "OPD attendance" };

const isDay = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/**
 * OPD attendance of one cohort: its OPD sessions, the ones with work first.
 * Each opens its own page, where the cases students sent are approved (that
 * makes them present) and marks by hand are the backup. A PDF of a day with no
 * session is still decided here. Papers of cases done offline (one per case) are listed below them only when there are
 * any. Only the Super Admin, or staff given the review permission.
 */
export default async function OpdPapersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : null);
  const cohort = pickCohort(one("cohort"), (await cookies()).get(COHORT_COOKIE)?.value ?? null);
  const show = filterFrom(one("show"));
  const from = isDay(one("from"));
  const to = isDay(one("to"));
  const [res, visits] = await Promise.all([opdPapers({ cohort: cohort ?? null, state: show === "all" ? null : show, from, to }), opdVisitCases(cohort ?? null)]);

  if (!res.ok || !visits.ok) {
    const bad = !res.ok ? res : (visits as Extract<typeof visits, { ok: false }>);
    return (
      <AdminPage title="OPD attendance" back={{ href: `/admin/clinic/opd-board${cohort ? `?cohort=${cohort}` : ""}`, label: "OPD" }}>
        {bad.code === "unavailable" ? (
          <div className="flex min-w-0 flex-col gap-1 border-y border-[var(--ds-hairline)] py-6">
            <p className="type-body font-semibold">{NOT_SET_UP}.</p>
            <p className="max-w-[60ch] type-small text-muted-foreground">{bad.error}</p>
          </div>
        ) : bad.code === "forbidden" ? (
          <Notice>Only the Super Admin, or staff given the permission to review papers, can open case PDFs.</Notice>
        ) : bad.code === "not_found" ? (
          <Empty>Make a batch first.</Empty>
        ) : (
          <LoadError what="the case PDFs" href="/admin/clinic/opd-board/papers" />
        )}
      </AdminPage>
    );
  }
  // The papers of cases done offline only: an OPD day's PDF is in the list above.
  const data = { ...res.data, papers: res.data.papers.filter((p) => p.caseSource !== "opd"), missing: res.data.missing?.filter((m) => m.caseSource !== "opd") };
  const filters = { cohort: data.cohortId, show, from, to };
  const all = await seenCohorts(clinicDb(), data.cohortId).catch(() => []);
  // Only a completed batch is view only here.
  const cohorts = all.map((c) => ({ id: c.id, name: c.name, completed: Boolean(c.completed) || Boolean(c.ended) }));
  const completed = Boolean(all.find((c) => c.id === data.cohortId)?.completed);
  const write = data.canReview && !completed;
  const today = todayInIndia();
  const paperId = one("paper");
  const paper = paperId ? data.papers.find((p) => p.id === paperId) : null;
  const actions = { list: opdPapers, review: opdReviewPaper, link: opdPaperLink, relink: opdRelinkPaper, casesOf: opdCasesOf, addOffline: opdAddOfflineCases, oldPapers: opdOldPapers, removeOld: opdRemoveOldPapers };
  // A day whose session was never made has no session page: its PDF is decided here.
  const noSession = (v: { sessionId?: string | null }) => !v.sessionId;
  const loose = { ...visits.data, waiting: visits.data.waiting.filter(noSession), sentBack: visits.data.sentBack.filter(noSession), accepted: [], notSent: [] };
  const offline = data.papers.length + (data.missing?.length ?? 0) > 0 || one("show") !== null;

  return (
    <AdminPage
      title="OPD attendance"
      lead={completed ? "Batch ended. View only." : undefined}
      actions={<CohortSwitcher cohorts={cohorts} current={data.cohortId} href={`/admin/clinic/opd-board/papers?cohort={cohort}${show === "waiting" ? "" : `&show=${show}`}`} />}
    >
      {paper ? null : <OpdSteps cohortId={data.cohortId} here="papers" />}
      {paper ? (
        <PaperReview key={paper.id} paper={paper} list={data.papers} filters={filters} query={one("q")} write={write} actions={actions} today={today} />
      ) : (
        <>
          <OpdSessions sessions={visits.data.sessions ?? []} cohort={data.cohortId} />
          {loose.waiting.length + loose.sentBack.length ? <VisitCases data={loose} write={write} actions={{ decide: opdDecideVisit, link: opdPaperLink }} /> : null}
          {offline ? (
            <More summary="Papers of cases done offline" open={one("show") !== null}>
              <PapersList data={data} filters={filters} initialQuery={one("q")} today={today} />
            </More>
          ) : null}
          {isSuperAdmin(me) ? <RemoveOldPapers cohortId={data.cohortId} actions={actions} /> : null}
        </>
      )}
    </AdminPage>
  );
}
