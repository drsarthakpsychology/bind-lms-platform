import { redirect } from "next/navigation";
import { oldestFirstWhenWaiting } from "@/lib/admin/queue";
import { agoLabel } from "@/lib/analytics/timeline";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import Link from "next/link";
import { loadCourseTaskStats, loadLectureReview, loadSubmissionReview, pageOf } from "@/lib/admin/submissions-review";
import { Inbox } from "lucide-react";
import { SubmissionReviewRow } from "./submission-review-row";
import { LectureReviewList, type LectureRowView } from "./lecture-review-list";
import { RemindButton } from "./remind-button";
import { REVIEW_TABS, reviewTabOf } from "./review-words";

import { PageHeader } from "@/components/design-system/page-header";
import { EmptyState } from "@/components/design-system/empty-state";
import { Badge } from "@/components/ui/badge";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { CourseTasksV2, LectureReviewV2, Pager, SubmissionsV2 } from "../_v2/review";
import { RowLink, Rows, btn } from "../_v2/kit";
import { reviewsWaiting } from "@/lib/prep/written-server";
import { adminDetailsLine, findPatientDetailsBy } from "@/lib/privacy/patient-details";

const UUID = /^[0-9a-f-]{36}$/i;
const PAGE_SIZE = 50;

/** "11 Dec, 3:30 pm" in India time. */
function ist(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

type Search = { course?: string; assignment?: string; status?: string; q?: string; page?: string; lesson?: string; tab?: string; cohort?: string };

export default async function SubmissionsPage({ searchParams }: { searchParams: Promise<Search> }) {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const sp = await searchParams;
  if (sp.lesson && UUID.test(sp.lesson)) return <LectureView lessonId={sp.lesson} sp={sp} canWrite={isSuperAdmin(me)} />;

  const { course: courseFilter, assignment: assignmentFilter, status: statusFilter, q } = sp;
  const { enriched, pendingCount, courses, assignments } = await loadSubmissionReview({ courseFilter, assignmentFilter, statusFilter, q });
  const ordered = oldestFirstWhenWaiting(enriched, statusFilter);
  const paged = pageOf(ordered, Number(sp.page) || 1, PAGE_SIZE);
  const pageHref = (p: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ course: courseFilter, assignment: assignmentFilter, status: statusFilter, q })) if (v) u.set(k, v);
    u.set("page", String(p));
    return `/admin/submissions?${u.toString()}`;
  };
  const courseStrip = courseFilter && UUID.test(courseFilter) ? await loadCourseTaskStats(courseFilter).catch(() => null) : null;
  const strip = courseStrip ? (
    <CourseTasksV2
      courseId={courseStrip.course.id}
      title={courseStrip.course.title}
      totals={courseStrip.totals}
      lectures={courseStrip.lectures.map((l) => ({ lessonId: l.lessonId, title: l.title, kind: l.task.kindLabel, stats: l.stats, maxMarks: l.task.maxMarks }))}
    />
  ) : null;
  const written = await reviewsWaiting().catch(() => 0);
  const top = (
    <>
      <Rows label="Also here">
        <RowLink href="/admin/submissions/written" title="Written answers" meta="Long and short answers students sent for marking" end={written ? `${written} to mark` : undefined} />
      </Rows>
      {strip}
    </>
  );

  // Checking one by one: the full page keeps these filters, so Next walks this list.
  const keep = new URLSearchParams();
  for (const [k, v] of Object.entries({ course: courseFilter, assignment: assignmentFilter, status: statusFilter, q })) if (v) keep.set(k, v);
  const reviewHref = (id: string) => `/admin/submissions/review/${id}${keep.toString() ? `?${keep.toString()}` : ""}`;
  const waiting = oldestFirstWhenWaiting(enriched.filter((s) => s.status === "pending_review"), "pending");

  const rows = paged.items.map((s) => (
    <SubmissionReviewRow
      key={s.id}
      v2
      reviewHref={reviewHref(s.id)}
      submissionId={s.id}
      studentName={s.studentName}
      studentEmail={s.studentEmail}
      courseTitle={s.courseTitle}
      lessonTitle={s.lessonTitle}
      lessonHref={s.lessonId ? `/admin/submissions?lesson=${s.lessonId}` : null}
      assignmentTitle={s.assignmentTitle}
      submittedAt={`${ist(s.submitted_at) ?? ""}${s.status === "pending_review" && s.submitted_at ? `, ${agoLabel(s.submitted_at)}` : ""}`}
      isLate={s.is_late}
      status={s.status}
      details={adminDetailsLine(findPatientDetailsBy(s.studentName, s.linkUrl ? null : s.text_content), s.submitted_at)}
      textContent={s.linkUrl && (s.kind === "linkedin" || s.kind === "link") ? null : s.text_content}
      linkUrl={s.linkUrl}
      audioStoragePath={s.audio_storage_path}
      note={s.note}
      score={s.score}
      feedback={s.feedback}
      files={s.files.map((f) => ({ id: f.id, originalName: f.original_name, storagePath: f.storage_path, format: f.format }))}
    />
  ));
  const pager = <Pager page={paged.page} pages={paged.pages} total={paged.total} href={pageHref} />;

  if (uiV2For(await readFlags(), me.role)) {
    return (
      <SubmissionsV2
        pending={pendingCount}
        status={statusFilter ?? ""}
        course={courseFilter ?? ""}
        assignment={assignmentFilter ?? ""}
        q={q ?? ""}
        courses={(courses ?? []).map((c) => ({ id: c.id as string, title: String(c.title) }))}
        assignments={(assignments ?? []).map((a) => ({ id: a.id as string, title: a.title ?? a.prompt_text?.slice(0, 40) ?? "Assignment" }))}
        count={paged.total}
        top={top}
        pager={pager}
        start={waiting.length ? { href: reviewHref(waiting[0].id), count: waiting.length } : null}
      >
        {rows.map((r) => r)}
      </SubmissionsV2>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Submissions"
        description="Work students have submitted, across every course."
        badge={
          <Badge variant={pendingCount > 0 ? "pending" : "draft"}>
            {pendingCount} pending review
          </Badge>
        }
      />

      {top}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          ["", "All"],
          ["pending", "To check"],
          ["redo", "Sent back"],
          ["accepted", "Accepted"],
          ["rejected", "Not accepted"],
          ["graded", "Graded"],
        ].map(([id, label]) => (
          <Link
            key={id}
            href={id ? `/admin/submissions?status=${id}` : "/admin/submissions"}
            aria-current={(statusFilter ?? "") === id ? "page" : undefined}
            className={
              (statusFilter ?? "") === id
                ? "rounded-md border-2 border-foreground bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                : "rounded-md border-2 border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent"
            }
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Name, course + assignment filters */}
      <div className="flex flex-wrap gap-2">
        <form action="/admin/submissions" method="get" className="flex flex-wrap items-center gap-2">
          {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Student name or email"
            aria-label="Student name or email"
            className="h-9 rounded-md border-2 border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
          <select
            name="course"
            aria-label="Course"
            defaultValue={courseFilter ?? ""}
            className="h-9 rounded-md border-2 border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/60"
          >
            <option value="">All courses</option>
            {(courses ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            name="assignment"
            aria-label="Assignment"
            defaultValue={assignmentFilter ?? ""}
            className="h-9 rounded-md border-2 border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/60"
          >
            <option value="">All assignments</option>
            {(assignments ?? []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.title ?? a.prompt_text?.slice(0, 40) ?? "Assignment"}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded-md border-2 border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent">
            Filter
          </button>
        </form>
      </div>

      {paged.total === 0 ? (
        <EmptyState
          icon={<Inbox className="size-6" aria-hidden />}
          title="No submissions match"
          description={pendingCount === 0 ? "You're all caught up." : "Try a different filter."}
        />
      ) : (
        <div className="space-y-3">
          {rows.map((r) => r)}
          {pager}
        </div>
      )}
    </div>
  );
}

/** One lecture's task: roster based, tabs, statistics strip, actions. Same look for the old and new admin. */
async function LectureView({ lessonId, sp, canWrite }: { lessonId: string; sp: Search; canWrite: boolean }) {
  const tab = reviewTabOf(sp.tab);
  const q = (sp.q ?? "").slice(0, 100);
  const cohort = (sp.cohort ?? "").slice(0, 200);
  const r = await loadLectureReview(lessonId, { tab, q, cohort, page: Number(sp.page) || 1, pageSize: PAGE_SIZE });
  if (!r) redirect("/admin/submissions");

  const href = (over: { tab?: string; page?: number }) => {
    const u = new URLSearchParams({ lesson: lessonId, tab: over.tab ?? tab });
    if (q) u.set("q", q);
    if (cohort) u.set("cohort", cohort);
    if (over.page && over.page > 1) u.set("page", String(over.page));
    return `/admin/submissions?${u.toString()}`;
  };
  const t = r.task;
  const facts = t
    ? [t.kindLabel, t.dueAt ? `Due ${ist(t.dueAt)}` : "No due time", t.allowLate ? null : "Late not taken", t.required ? "Must do" : "Optional", t.published ? null : "Not live", t.maxMarks !== null ? `Out of ${t.maxMarks}` : null]
        .filter(Boolean)
        .join(" · ")
    : "";

  const rows: LectureRowView[] = r.page.items.map((x) => ({
    studentId: x.studentId,
    name: x.name,
    email: x.email,
    rollNumber: x.rollNumber,
    cohorts: x.cohorts,
    submissionId: x.submissionId,
    state: x.state,
    sentLabel: ist(x.sentAt),
    late: x.late,
    link: x.link,
    text: x.text,
    note: x.note,
    hasAudio: Boolean(x.audioPath),
    audioPath: x.audioPath,
    files: x.files,
    earlierFiles: x.earlierFiles,
    earlier: x.earlier,
    quiz: x.quiz,
    score: x.score,
    feedback: x.feedback,
    redoCount: x.redoCount,
    reviewedLabel: ist(x.reviewedAt),
    flags: x.flags,
  }));

  const EMPTY: Record<string, string> = {
    check: "Nothing is waiting for a check.",
    redo: "Nothing is sent back.",
    accepted: "Nothing accepted yet.",
    rejected: "Nothing marked not accepted.",
    notsent: "Everyone on the roster has sent something.",
    all: "Nobody can watch this lecture yet.",
  };

  return (
    <LectureReviewV2
      lessonId={lessonId}
      title={r.lecture.title}
      courseTitle={r.lecture.courseTitle}
      courseHref={r.lecture.courseId ? `/admin/courses/${r.lecture.courseId}` : "/admin/submissions"}
      facts={facts}
      hasTask={Boolean(t)}
      notReady={!r.ready && canWrite}
      stats={r.stats}
      maxMarks={t?.maxMarks ?? null}
      tab={tab}
      tabs={REVIEW_TABS.map((x) => ({ id: x.id, label: x.label, href: href({ tab: x.id }), count: r.counts[x.id] }))}
      q={q}
      cohort={cohort}
      cohorts={r.cohorts}
      actions={
        t ? (
          <>
            {canWrite ? <RemindButton lessonId={lessonId} notSent={r.stats.notSent} /> : null}
            <a href={`/api/admin/submissions/csv?lesson=${lessonId}`} className={btn.quiet}>
              Download CSV
            </a>
          </>
        ) : null
      }
      pager={<Pager page={r.page.page} pages={r.page.pages} total={r.page.total} href={(p) => href({ page: p })} />}
      emptyText={q || cohort ? "Nobody matches. Try a different filter." : EMPTY[tab]}
    >
      {rows.length ? <LectureReviewList rows={rows} canWrite={canWrite} maxMarks={t?.maxMarks ?? null} notReady={!r.ready} /> : null}
    </LectureReviewV2>
  );
}
