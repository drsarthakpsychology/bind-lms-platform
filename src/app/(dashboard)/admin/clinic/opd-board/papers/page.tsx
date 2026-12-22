import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { CohortSwitcher } from "@/components/admin/cohort-switcher";
import { COHORT_COOKIE, pickCohort } from "@/lib/admin/cohort-cookie";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { cohortList } from "@/lib/clinic/data";
import { clinicDb } from "@/lib/clinic/db";
import { localDate } from "@/lib/clinic/time";
import { AdminPage, Empty, LoadError, Notice } from "../../../_v2/kit";
import { NOT_SET_UP } from "../../_ui/board-logic";
import { OpdSteps } from "../../_ui/opd-steps";
import { filterFrom } from "../../_ui/papers-logic";
import { PaperReview, PapersList, RemoveOldPapers } from "../../_ui/papers-review";
import { opdAddOfflineCases, opdCasesOf, opdOldPapers, opdPaperLink, opdPapers, opdRelinkPaper, opdRemoveOldPapers, opdReviewPaper } from "../actions";

export const dynamic = "force-dynamic";

const todayInIndia = () => localDate(Date.now());
export const metadata = { title: "OPD case papers" };

const isDay = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

/**
 * OPD case papers of one cohort: quick filters (to review, missing, late, sent
 * back, accepted), search by name, visit dates; a paper opens one at a time
 * with the PDF, Accept / Ask for changes / Not accepted, and Previous / Next.
 * Only the Super Admin, or staff given the review permission.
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
  const res = await opdPapers({ cohort: cohort ?? null, state: show === "all" ? null : show, from, to });

  if (!res.ok) {
    return (
      <AdminPage title="OPD case papers" back={{ href: "/admin/clinic/opd-board", label: "OPD" }}>
        {res.code === "unavailable" ? (
          <div className="flex min-w-0 flex-col gap-1 border-y border-[var(--ds-hairline)] py-6">
            <p className="type-body font-semibold">{NOT_SET_UP}.</p>
            <p className="max-w-[60ch] type-small text-muted-foreground">{res.error}</p>
          </div>
        ) : res.code === "forbidden" ? (
          <Notice>Only the Super Admin, or staff given the permission to review papers, can open case papers.</Notice>
        ) : res.code === "not_found" ? (
          <Empty>Make a cohort first.</Empty>
        ) : (
          <LoadError what="the case papers" href="/admin/clinic/opd-board/papers" />
        )}
      </AdminPage>
    );
  }
  const data = res.data;
  const filters = { cohort: data.cohortId, show, from, to };
  const all = await cohortList(clinicDb()).catch(() => []);
  // Ended batches go to the picker's hidden group; only a completed one is view only here, as before.
  const cohorts = all.map((c) => ({ id: c.id, name: c.name, completed: Boolean(c.completed) || Boolean(c.ended) }));
  const completed = Boolean(all.find((c) => c.id === data.cohortId)?.completed);
  const write = data.canReview && !completed;
  const today = todayInIndia();
  const paperId = one("paper");
  const paper = paperId ? data.papers.find((p) => p.id === paperId) : null;
  const actions = { list: opdPapers, review: opdReviewPaper, link: opdPaperLink, relink: opdRelinkPaper, casesOf: opdCasesOf, addOffline: opdAddOfflineCases, oldPapers: opdOldPapers, removeOld: opdRemoveOldPapers };

  return (
    <AdminPage
      title="OPD case papers"
      lead={completed ? "Batch ended. View only." : undefined}
      actions={<CohortSwitcher cohorts={cohorts} current={data.cohortId} href={`/admin/clinic/opd-board/papers?cohort={cohort}${show === "waiting" ? "" : `&show=${show}`}`} />}
    >
      {paper ? null : <OpdSteps cohortId={data.cohortId} here="papers" />}
      {paper ? (
        <PaperReview key={paper.id} paper={paper} list={data.papers} filters={filters} query={one("q")} write={write} actions={actions} today={today} />
      ) : (
        <>
          {paperId ? <Notice>That paper is not in this list any more. It may have been reviewed or moved.</Notice> : null}
          <PapersList data={data} filters={filters} initialQuery={one("q")} today={today} />
          {isSuperAdmin(me) ? <RemoveOldPapers cohortId={data.cohortId} actions={actions} /> : null}
        </>
      )}
    </AdminPage>
  );
}
