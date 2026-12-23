import * as React from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { AdminPage, Block, Empty, Figures, Notice, RowLink, Rows, Status, Tag, ViewTabs, control, btn, link, nameLink, table, type Tone } from "./kit";

/* ---------------------------------------------------------------- */
/* Needs a look (triage)                                             */
/* ---------------------------------------------------------------- */

export type TriageNeed = {
  id: string;
  sessionId: string;
  /** Student's name, or their email's prefix when no name is set. */
  studentName: string;
  /** Their cohort's name, empty when they are in none. */
  cohort: string;
  /** "16 Dec, 6:00 pm" in India time, pre-formatted. */
  when: string;
  /** Plain-language reason this session needs a human, e.g. "Reassured too early". */
  reason: string;
  /** "warn" for something flagged (early reassurance, no AI score), "info" for a first session. */
  tone: "info" | "warn";
};
export type WeakItem = { itemId: string; prompt?: string; correctPct: number; attempts: number };

/** Review, needs a look (v2). The queue first; weak quiz questions under it as a table. */
export function TriageV2({ needs, autoReleased, weakQuizItems }: { needs: TriageNeed[]; autoReleased: number; weakQuizItems: WeakItem[] }) {
  return (
    <AdminPage title="Practice scores to check" lead={`${needs.length} practice session${needs.length === 1 ? "" : "s"} to check · ${autoReleased} released without review this week`}>
      <Block title="Practice sessions" count={needs.length || undefined}>
        {needs.length ? (
          <Rows label="Sessions to review">
            {needs.map((n) => (
              <RowLink
                key={n.id}
                href={`/admin/sim-review?session=${n.sessionId}`}
                title={n.studentName}
                meta={
                  <>
                    <span className="block">{n.cohort ? `${n.cohort} · ${n.when}` : n.when}</span>
                    <span className="mt-1 block">
                      <Status tone={n.tone}>{n.reason}</Status>
                    </span>
                  </>
                }
                end={<span className="type-small font-semibold text-link">Review session</span>}
              />
            ))}
          </Rows>
        ) : (
          <Empty>The queue is clear. New flagged sessions land here.</Empty>
        )}
      </Block>
      {weakQuizItems.length ? (
        <Block title="Quiz questions most students get wrong" count={weakQuizItems.length}>
          <table className={cn(table.root, "hidden md:table")}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Question</th>
                <th scope="col" className={cn(table.th, "text-right")}>Correct</th>
                <th scope="col" className={cn(table.th, "text-right")}>Attempts</th>
              </tr>
            </thead>
            <tbody>
              {weakQuizItems.map((q) => (
                <tr key={q.itemId} className={table.tr}>
                  <td className={cn(table.td, "[overflow-wrap:anywhere]")}>{q.prompt ?? q.itemId}</td>
                  <td className={cn(table.td, table.num)}>{q.correctPct}%</td>
                  <td className={cn(table.td, table.num)}>{q.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Rows className="md:hidden">
            {weakQuizItems.map((q) => (
              <li key={q.itemId} className="flex min-w-0 flex-col gap-1 py-3">
                <span className="type-small font-semibold [overflow-wrap:anywhere]">{q.prompt ?? q.itemId}</span>
                <span className="type-small text-muted-foreground type-num">{q.correctPct}% correct · {q.attempts} attempts</span>
              </li>
            ))}
          </Rows>
        </Block>
      ) : null}
    </AdminPage>
  );
}

/* ---------------------------------------------------------------- */
/* Submissions                                                       */
/* ---------------------------------------------------------------- */

/** Submissions (v2). One filter bar (status tabs, name, course, assignment); each row opens in place to review. */
export function SubmissionsV2({
  pending,
  status,
  course,
  assignment,
  q = "",
  courses,
  assignments,
  count,
  top,
  pager,
  start,
  children,
}: {
  pending: number;
  status: string;
  course: string;
  assignment: string;
  q?: string;
  courses: { id: string; title: string }[];
  assignments: { id: string; title: string }[];
  count: number;
  /** Above the list (the course task strip when a course is chosen). */
  top?: React.ReactNode;
  pager?: React.ReactNode;
  /** The first hand-in still to check in this list, opened on a full page: the way into checking them one after another. */
  start?: { href: string; count: number } | null;
  children: React.ReactNode;
}) {
  const known = ["pending", "redo", "accepted", "rejected", "graded"];
  const cur = known.includes(status) ? status : "all";
  const keep = (s: string) => {
    const p = new URLSearchParams();
    if (s !== "all") p.set("status", s);
    if (course) p.set("course", course);
    if (assignment) p.set("assignment", assignment);
    if (q) p.set("q", q);
    const qs = p.toString();
    return qs ? `/admin/submissions?${qs}` : "/admin/submissions";
  };
  return (
    <AdminPage
      title="Submitted work"
      lead={pending ? `${pending} waiting for a check` : "Nothing is waiting for a check."}
      actions={
        start ? (
          <Link href={start.href} className={btn.primary}>
            Check {start.count} one by one
          </Link>
        ) : undefined
      }
    >
      {top}
      <div className="flex min-w-0 flex-col gap-3">
        <ViewTabs
          label="Status"
          current={cur}
          tabs={[
            { id: "all", label: "All", href: keep("all") },
            { id: "pending", label: "To check", href: keep("pending"), count: pending },
            { id: "redo", label: "Do it again", href: keep("redo") },
            { id: "accepted", label: "Accepted", href: keep("accepted") },
            { id: "rejected", label: "Not accepted", href: keep("rejected") },
            { id: "graded", label: "Graded", href: keep("graded") },
          ]}
        />
        <form action="/admin/submissions" method="get" className="flex min-w-0 flex-wrap items-center gap-2">
          {cur !== "all" ? <input type="hidden" name="status" value={cur} /> : null}
          <label className="min-w-0 flex-1 basis-48 sm:flex-none">
            <span className="sr-only">Student name or email</span>
            <input type="search" name="q" defaultValue={q} placeholder="Student name or email" className={cn(control, "w-full sm:w-56")} />
          </label>
          <label className="min-w-0 flex-1 basis-48 sm:flex-none">
            <span className="sr-only">Course</span>
            <select name="course" defaultValue={course} className={cn(control, "w-full sm:max-w-64")}>
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </label>
          <label className="min-w-0 flex-1 basis-48 sm:flex-none">
            <span className="sr-only">Assignment</span>
            <select name="assignment" defaultValue={assignment} className={cn(control, "w-full sm:max-w-64")}>
              <option value="">All assignments</option>
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
          </label>
          <button type="submit" className={btn.quiet}>Filter</button>
        </form>
      </div>
      {count ? (
        <div className="flex min-w-0 flex-col">
          <div aria-hidden className="sticky top-[var(--top-h)] z-[2] hidden grid-cols-[minmax(0,1fr)_9rem_8rem_1rem] gap-x-4 border-b border-[var(--ds-card-line)] bg-background py-2 type-caption font-semibold text-muted-foreground md:grid">
            <span>Assignment and student</span>
            <span>Submitted</span>
            <span>Status</span>
            <span />
          </div>
          <div className="flex min-w-0 flex-col border-t border-[var(--ds-hairline)] md:border-t-0">{children}</div>
          {pager}
        </div>
      ) : <Empty>{pending === 0 ? "No submissions match. You are all caught up." : "No submissions match. Try a different filter."}</Empty>}
    </AdminPage>
  );
}

/* ---------------------------------------------------------------- */
/* Lecture tasks                                                     */
/* ---------------------------------------------------------------- */

export type TaskStatsV2 = {
  roster: number;
  sent: number;
  toCheck: number;
  accepted: number;
  redo: number;
  rejected: number;
  notSent: number;
  onTime: number;
  late: number;
  averageMarks: number | null;
};

/** The statistics strip of a lecture's or a course's task. Numbers in one quiet line, no boxes. */
export function TaskStatsStrip({ stats, maxMarks, rosterLabel = "on the roster", className }: { stats: TaskStatsV2; maxMarks?: number | null; rosterLabel?: string; className?: string }) {
  const items: { value: React.ReactNode; label: React.ReactNode }[] = [
    { value: stats.roster, label: rosterLabel },
    { value: stats.sent, label: "sent" },
    { value: stats.toCheck, label: "to check" },
    { value: stats.accepted, label: "accepted" },
    { value: stats.redo, label: "do it again" },
    { value: stats.rejected, label: "not accepted" },
    { value: stats.notSent, label: "not sent" },
    { value: `${stats.onTime} / ${stats.late}`, label: "on time / late" },
  ];
  if (maxMarks !== undefined && maxMarks !== null) items.push({ value: stats.averageMarks === null ? "-" : `${stats.averageMarks} / ${maxMarks}`, label: "average marks" });
  else if (maxMarks === undefined && stats.averageMarks !== null) items.push({ value: stats.averageMarks, label: "average marks" });
  return (
    <section aria-label="Task numbers" className={className}>
      <Figures items={items} />
    </section>
  );
}

/** One page of a long list: Previous, "Page n of m", Next (links, so each page has an address). */
export function Pager({ page, pages, total, href }: { page: number; pages: number; total: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-3 type-small text-muted-foreground">
      <span className="type-num">
        Page {page} of {pages} · {total} in all
      </span>
      <span className="flex gap-2">
        {page > 1 ? <Link href={href(page - 1)} className={btn.quiet}>Previous</Link> : <span className={cn(btn.quiet, "pointer-events-none opacity-45")} aria-disabled>Previous</span>}
        {page < pages ? <Link href={href(page + 1)} className={btn.quiet}>Next</Link> : <span className={cn(btn.quiet, "pointer-events-none opacity-45")} aria-disabled>Next</span>}
      </span>
    </nav>
  );
}

/**
 * One lecture's task review (v2): the header facts, the statistics strip,
 * the tabs, the filters (name, cohort) and the list (a client part passed in).
 */
export function LectureReviewV2({
  lessonId,
  title,
  courseTitle,
  courseHref,
  facts,
  hasTask,
  notReady,
  stats,
  maxMarks,
  tab,
  tabs,
  q,
  cohort,
  cohorts,
  actions,
  pager,
  emptyText,
  children,
}: {
  lessonId: string;
  title: string;
  courseTitle: string;
  courseHref: string;
  /** "LinkedIn post · Due 16 Dec, 6:00 pm · Must do". */
  facts: string;
  hasTask: boolean;
  /** The database step is not pasted: Do it again and Not accepted wait for it. */
  notReady: boolean;
  stats: TaskStatsV2;
  maxMarks: number | null;
  tab: string;
  tabs: { id: string; label: string; href: string; count?: number | null }[];
  q: string;
  cohort: string;
  cohorts: string[];
  actions?: React.ReactNode;
  pager?: React.ReactNode;
  emptyText: string;
  children: React.ReactNode;
}) {
  return (
    <AdminPage title={title} lead={hasTask ? `${courseTitle} · ${facts}` : courseTitle} back={{ href: courseHref, label: courseTitle || "Submissions" }} actions={actions}>
      {!hasTask ? (
        <Empty>This lecture has no task. Switch one on from the lecture&apos;s edit form.</Empty>
      ) : (
        <>
          {notReady ? <Notice>Do it again and Not accepted work once the database step 2026_12_13_lecture_tasks.sql is pasted. Accept works now.</Notice> : null}
          <TaskStatsStrip stats={stats} maxMarks={maxMarks} />
          <div className="flex min-w-0 flex-col gap-3">
            <ViewTabs label="Task status" current={tab} tabs={tabs} />
            <form action="/admin/submissions" method="get" className="flex min-w-0 flex-wrap items-center gap-2">
              <input type="hidden" name="lesson" value={lessonId} />
              <input type="hidden" name="tab" value={tab} />
              <label className="min-w-0 flex-1 basis-48 sm:flex-none">
                <span className="sr-only">Student name, email or roll number</span>
                <input type="search" name="q" defaultValue={q} placeholder="Name, email or roll number" className={cn(control, "w-full sm:w-64")} />
              </label>
              {cohorts.length > 1 ? (
                <label className="min-w-0 flex-1 basis-40 sm:flex-none">
                  <span className="sr-only">Cohort</span>
                  <select name="cohort" defaultValue={cohort} className={cn(control, "w-full sm:max-w-56")}>
                    <option value="">All cohorts</option>
                    {cohorts.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              <button type="submit" className={btn.quiet}>Filter</button>
            </form>
          </div>
          {React.Children.count(children) ? (
            <div className="flex min-w-0 flex-col">
              {children}
              {pager}
            </div>
          ) : (
            <Empty>{emptyText}</Empty>
          )}
        </>
      )}
    </AdminPage>
  );
}

/** The course's task strip with one row per lecture that has a task (shown when a course is chosen). */
export function CourseTasksV2({ courseId, title, totals, lectures }: { courseId: string; title: string; totals: TaskStatsV2; lectures: { lessonId: string; title: string; kind: string; stats: TaskStatsV2; maxMarks: number | null }[] }) {
  if (!lectures.length) return null;
  return (
    <Block title={`Lecture tasks in ${title}`} count={lectures.length} action={<a href={`/api/admin/submissions/csv?course=${courseId}`} className={link}>Download CSV</a>}>
      <TaskStatsStrip stats={totals} rosterLabel="students" className="pb-2" />
      <table className={cn(table.root, "hidden md:table")}>
        <thead>
          <tr>
            <th scope="col" className={table.th}>Lecture</th>
            <th scope="col" className={cn(table.th, "text-right")}>Sent</th>
            <th scope="col" className={cn(table.th, "text-right")}>To check</th>
            <th scope="col" className={cn(table.th, "text-right")}>Accepted</th>
            <th scope="col" className={cn(table.th, "text-right")}>Not sent</th>
            <th scope="col" className={cn(table.th, "text-right")}>Late</th>
            <th scope="col" className={cn(table.th, "text-right")}>Average marks</th>
          </tr>
        </thead>
        <tbody>
          {lectures.map((l) => (
            <tr key={l.lessonId} className={table.tr}>
              <td className={table.td}>
                <Link href={`/admin/submissions?lesson=${l.lessonId}`} className={nameLink}>{l.title}</Link>
                <span className="block type-caption text-muted-foreground">{l.kind}</span>
              </td>
              <td className={cn(table.td, table.num)}>{l.stats.sent}</td>
              <td className={cn(table.td, table.num)}>{l.stats.toCheck}</td>
              <td className={cn(table.td, table.num)}>{l.stats.accepted}</td>
              <td className={cn(table.td, table.num)}>{l.stats.notSent}</td>
              <td className={cn(table.td, table.num)}>{l.stats.late}</td>
              <td className={cn(table.td, table.num)}>{l.maxMarks !== null && l.stats.averageMarks !== null ? `${l.stats.averageMarks} / ${l.maxMarks}` : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Rows className="md:hidden">
        {lectures.map((l) => (
          <RowLink key={l.lessonId} href={`/admin/submissions?lesson=${l.lessonId}`} title={l.title} meta={`${l.stats.sent} sent · ${l.stats.toCheck} to check · ${l.stats.notSent} not sent`} />
        ))}
      </Rows>
    </Block>
  );
}

/* ---------------------------------------------------------------- */
/* Doubts and concerns                                               */
/* ---------------------------------------------------------------- */

export type DoubtRowV2 = { id: string; title: string; concern: boolean; author: string; cohort: string; when: string; /** Waits for the team (src/lib/doubts/waiting.ts). */ waiting: boolean; replies: number; solved: boolean; place?: string };

export function DoubtsV2({
  ready,
  view,
  views,
  filter,
  list,
  emptyText,
  body,
  hrefFor = (id) => `/admin/doubts/${id}`,
}: {
  ready: boolean;
  view: string;
  views: { id: string; label: string; href: string; count?: number | null }[];
  filter?: React.ReactNode;
  list: DoubtRowV2[];
  emptyText: string;
  /** A view with its own content (Reported) in place of the list and its filters. */
  body?: React.ReactNode;
  /** Where a row opens: the doubt inside the admin area, with the list's filters kept so Next walks this list. */
  hrefFor?: (id: string) => string;
}) {
  const st = (d: DoubtRowV2): { tone: Tone; label: string } => (d.solved ? { tone: "ok", label: "Solved" } : !d.waiting ? { tone: "quiet", label: "Answered" } : d.replies ? { tone: "warn", label: "Wrote back" } : { tone: "warn", label: "No answer yet" });
  return (
    <AdminPage title="Doubts and concerns" lead="Private concerns are seen only by the student and the VIBHA team.">
      {!ready ? (
        <Notice>The doubts board is not switched on yet (database step 2026_11_access_doubts.sql).</Notice>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-3">
            <ViewTabs label="Views" current={view} tabs={views} />
            {body ? null : filter}
          </div>
          {body ? (
            body
          ) : list.length ? (
            <>
              <table className={cn(table.root, "hidden md:table")}>
                <thead>
                  <tr>
                    <th scope="col" className={cn(table.th, "w-[46%]")}>Doubt</th>
                    <th scope="col" className={table.th}>Student</th>
                    <th scope="col" className={table.th}>Asked</th>
                    <th scope="col" className={cn(table.th, "text-right")}>Replies</th>
                    <th scope="col" className={table.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((d) => (
                    <tr key={d.id} className={table.tr}>
                      <td className={table.td}>
                        <Link href={hrefFor(d.id)} className={nameLink}>{d.title}</Link>
                        {d.place ? <span className="block text-muted-foreground [overflow-wrap:anywhere]">{d.place}</span> : null}
                        {d.concern ? <span className="mt-1 block"><Tag tone="alert">Private concern</Tag></span> : null}
                      </td>
                      <td className={table.td}>
                        <span className="block [overflow-wrap:anywhere]">{d.author}</span>
                        <span className="block text-muted-foreground [overflow-wrap:anywhere]">{d.cohort}</span>
                      </td>
                      <td className={cn(table.td, "whitespace-nowrap text-muted-foreground")}>{d.when}</td>
                      <td className={cn(table.td, table.num)}>{d.replies}</td>
                      <td className={cn(table.td, "whitespace-nowrap")}><Status tone={st(d).tone}>{st(d).label}</Status></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Rows className="md:hidden">
                {list.map((d) => (
                  <RowLink
                    key={d.id}
                    href={hrefFor(d.id)}
                    title={d.title}
                    meta={
                      <>
                        <span className="block">{d.author} · {d.cohort} · {d.when}</span>
                        {d.place ? <span className="block [overflow-wrap:anywhere]">{d.place}</span> : null}
                        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <Status tone={st(d).tone}>{st(d).label}</Status>
                          {d.concern ? <Tag tone="alert">Private concern</Tag> : null}
                        </span>
                      </>
                    }
                  />
                ))}
              </Rows>
            </>
          ) : (
            <Empty>{emptyText}</Empty>
          )}
        </>
      )}
    </AdminPage>
  );
}
