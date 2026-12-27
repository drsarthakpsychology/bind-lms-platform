import { adminSight } from "@/lib/people/sight";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircleQuestion, ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { doubtsReady, loadDoubts } from "@/lib/doubts/data";
import { createAdminClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/design-system/page-header";
import { agoLabel } from "@/lib/analytics/timeline";
import { cn } from "@/lib/utils";
import { FilterBar } from "@/components/admin/filter-bar";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { DoubtsV2 } from "../_v2/review";
import { placeLine } from "@/lib/doubts/place";
import { wallReports } from "@/lib/app-api/admin-r2b";
import { reportLabel } from "../wall-reports/report-label";
import { WallReportsList } from "../wall-reports/wall-reports-list";
import { isDoubtWaiting } from "@/lib/doubts/waiting";
import { clinicDb } from "@/lib/clinic/db";
import { nowMs } from "@/lib/crm/stages";
import { laterLine, myTalkLater, talkUntil } from "@/lib/today/later";
import { byStudent, doubtKindOf, doubtQueue, doubtViewOf, keepQuery, rowTitle } from "@/lib/admin/queue";

export const metadata: Metadata = { title: "Doubts & concerns" };
export const dynamic = "force-dynamic";

const VIEWS = [
  { id: "open", label: "Waiting" },
  { id: "concerns", label: "Private concerns" },
  { id: "reported", label: "Reported" },
  { id: "wrong", label: "Answer looks wrong" },
  { id: "all", label: "All doubts" },
] as const;

/**
 * Review → Doubts & concerns (2026-11 redesign). The admin's job here is to
 * reply, not to ask: what waits for the team opens first, private concerns at the top,
 * filterable by cohort. Each opens the thread to reply or mark solved.
 */
export default async function AdminDoubtsPage({ searchParams }: { searchParams: Promise<{ view?: string; cohort?: string; q?: string; status?: string; kind?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const session = await getSession();
  if (session.status !== "ok") redirect("/dashboard");
  const sp = await searchParams;
  const view = (VIEWS.map((v) => v.id) as string[]).includes(sp.view ?? "") ? sp.view! : "open";
  const v2 = uiV2For(await readFlags(), me.role);
  if (!(await doubtsReady())) {
    if (v2) return <DoubtsV2 ready={false} view={view} views={[]} list={[]} emptyText="" />;
    return <p className="rounded-2xl border-2 border-foreground bg-card p-4 text-sm">The doubts board isn&apos;t switched on yet (database update 2026_11_access_doubts.sql).</p>;
  }
  const now = nowMs();
  const [items, { data: cohorts }, reports, aside] = await Promise.all([
    loadDoubts({ userId: session.profile.id, isAdmin: true, cohortIds: [], cohortFilter: sp.cohort ?? null }),
    createAdminClient().from("cohorts").select("id, name").order("created_at"),
    wallReports(createAdminClient()).catch(() => []),
    myTalkLater(clinicDb(), session.profile.id, now),
  ]);
  const laterOf = (d: (typeof items)[number]) => {
    const until = d.kind === "doubt" && isDoubtWaiting(d) ? talkUntil(aside, `doubt:${d.id}`, d.waitingSince ?? d.createdAt) : undefined;
    return until ? laterLine(until, now) : undefined;
  };
  const sight = await adminSight();
  const cohortName = new Map((cohorts ?? []).filter((c) => !sight.hiddenCohorts.has(c.id as string)).map((c) => [c.id as string, c.name as string]));
  const { list, concerns, open, wrong, needle, status } = doubtQueue(items, { view: doubtViewOf(view), q: sp.q, status: sp.status, kind: doubtKindOf(sp.kind) });
  // A row opens the doubt inside the admin area, with this list's view and filters kept for Next.
  const keep = keepQuery({ view, cohort: sp.cohort, q: sp.q, status: sp.status, kind: doubtKindOf(sp.kind) });
  const q = (v: string, c?: string) => `/admin/doubts?view=${v}${c ? `&cohort=${c}` : ""}`;

  const reported = <WallReportsList v2={v2} reports={reports.map((r) => ({ id: r.id, content: r.text, reason: r.reason, createdAt: r.at, label: reportLabel(r), href: r.doubtId ? `/admin/doubts/${r.doubtId}?view=reported` : null }))} />;

  if (v2) {
    return (
      <DoubtsV2
        ready
        body={view === "reported" ? reported : undefined}
        view={view}
        views={VIEWS.map((v) => ({ id: v.id, label: v.label, href: q(v.id, sp.cohort), count: v.id === "concerns" ? concerns : v.id === "open" ? open : v.id === "wrong" ? wrong : v.id === "reported" ? reports.length : null }))}
        filter={
          <FilterBar
            v2
            search={{ label: "Search doubts", placeholder: "Search by title, student or topic" }}
            selects={[
              { param: "cohort", label: "Batch", allLabel: "All batches", options: (cohorts ?? []).map((c) => ({ value: c.id as string, label: String(c.name) })) },
              { param: "status", label: "Status", allLabel: "Any status", options: [{ value: "open", label: "Open" }, { value: "solved", label: "Solved" }, { value: "hidden", label: "Hidden" }] },
              ...(view === "open" ? [{ param: "kind", label: "Kind", allLabel: "Doubts and concerns", options: [{ value: "doubt", label: "Doubts only" }, { value: "complaint", label: "Private concerns only" }] }] : []),
            ]}
          />
        }
        hrefFor={(doubtId) => `/admin/doubts/${doubtId}${keep}`}
        allHrefFor={(doubtId) => `/admin/doubts/${doubtId}${keepQuery({ view, cohort: sp.cohort, q: sp.q, status: sp.status, kind: doubtKindOf(sp.kind), all: "1" })}`}
        list={byStudent(view === "open" ? [...list.filter((d) => !laterOf(d)), ...list.filter(laterOf)] : list).map((g) => g.map((d) => ({ later: laterOf(d), id: d.id, title: rowTitle(d), concern: d.kind === "complaint", author: d.author, cohort: d.cohortId ? cohortName.get(d.cohortId) ?? "Batch" : "No batch", when: agoLabel(isDoubtWaiting(d) ? d.waitingSince ?? d.createdAt : d.createdAt), replies: d.replies, waiting: isDoubtWaiting(d), solved: d.status === "solved", place: d.place && d.kind !== "complaint" ? placeLine(d.place) : undefined })))}
        emptyText={needle || status || sp.kind ? "Nothing matches these filters." : view === "concerns" ? "No private concerns." : "Nothing here."}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Doubts & concerns" description="Reply to students. Private concerns are seen only by the student and the VIBHA team." />
      <nav aria-label="Views" className="flex flex-wrap gap-1 rounded-2xl border-2 border-foreground bg-card p-1">
        {VIEWS.map((v) => {
          const n = v.id === "concerns" ? concerns : v.id === "open" ? open : v.id === "wrong" ? wrong : v.id === "reported" ? reports.length : null;
          return (
            <Link key={v.id} href={q(v.id, sp.cohort)} aria-current={view === v.id ? "page" : undefined} className={cn("flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold", view === v.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>
              {v.label}
              {n ? <span className="rounded-full bg-destructive px-1.5 text-[0.7rem] text-white">{n}</span> : null}
            </Link>
          );
        })}
      </nav>
      {view === "reported" ? reported : null}
      <FilterBar
        search={{ label: "Search doubts", placeholder: "Search by title, student or topic" }}
        selects={[
          { param: "cohort", label: "Batch", allLabel: "All batches", options: (cohorts ?? []).map((c) => ({ value: c.id as string, label: String(c.name) })) },
          { param: "status", label: "Status", allLabel: "Any status", options: [{ value: "open", label: "Open" }, { value: "solved", label: "Solved" }, { value: "hidden", label: "Hidden" }] },
        ]}
      />
      {view === "reported" ? null : list.length ? (
        <ul className="divide-y-2 divide-foreground/10 overflow-hidden rounded-2xl border-2 border-foreground bg-card">
          {byStudent(list).flat().map((d) => (
            <li key={d.id}>
              <Link href={`/admin/doubts/${d.id}${keep}`} className="flex items-start gap-3 px-4 py-3 hover:bg-accent">
                {d.kind === "complaint" ? <ShieldAlert className="mt-0.5 size-5 shrink-0 text-status-alert-fg" aria-hidden /> : <MessageCircleQuestion className="mt-0.5 size-5 shrink-0 text-link" aria-hidden />}
                <span className="min-w-0 flex-1">
                  <span className="block font-bold break-words">{rowTitle(d)}</span>
                  <span className="block text-caption text-muted-foreground">
                    {d.author} · {d.cohortId ? cohortName.get(d.cohortId) ?? "Batch" : "No batch"} · {agoLabel(d.createdAt)} · {d.replies} repl{d.replies === 1 ? "y" : "ies"}
                  </span>
                  {d.place && d.kind !== "complaint" ? <span className="block text-caption text-muted-foreground break-words">{placeLine(d.place)}</span> : null}
                </span>
                <span className={cn("shrink-0 rounded-full border-2 px-2 py-0.5 text-[0.7rem] font-bold", d.status === "solved" ? "border-foreground bg-status-success-bg" : "border-foreground/30")}>{d.status === "solved" ? "Solved" : "Open"}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-6 text-center text-sm text-muted-foreground">{needle || status ? "Nothing matches these filters." : view === "concerns" ? "No private concerns. Good." : "Nothing here."}</p>
      )}
    </div>
  );
}
