import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { studentHref } from "@/components/admin/student-link";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { keepQuery, oldestFirstWhenWaiting, placeIn } from "@/lib/admin/queue";
import { loadSubmissionReview } from "@/lib/admin/submissions-review";
import { AdminPage, link } from "../../../_v2/kit";
import { ReviewOne } from "../../review-one";
import { inStatus } from "../../review-words";
import { adminDetailsLine, findPatientDetailsBy } from "@/lib/privacy/patient-details";

export const metadata: Metadata = { title: "Check work" };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

function ist(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/**
 * One hand-in on a page of its own: the student's work with room to read it,
 * and the decision fixed to the bottom of the screen. It keeps the filters of
 * the Submissions list it was opened from, so Next and "Accept and next" walk
 * that list. A View Admin reads and moves; only a Super Admin decides.
 */
export default async function ReviewOnePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ course?: string; assignment?: string; status?: string; q?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const sp = await searchParams;

  // Read without the status filter, so a hand-in just decided (and so out of "To check") still opens.
  const { enriched } = await loadSubmissionReview({ courseFilter: sp.course, assignmentFilter: sp.assignment, q: sp.q });
  const s = enriched.find((x) => x.id === id);
  if (!s) notFound();
  const queue = oldestFirstWhenWaiting(enriched.filter((x) => inStatus(x.status, sp.status)), sp.status);
  const place = placeIn(queue.map((x) => x.id), id);
  const keep = keepQuery({ course: sp.course, assignment: sp.assignment, status: sp.status, q: sp.q });
  const href = (x: string | null) => (x ? `/admin/submissions/review/${x}${keep}` : null);
  const toCheck = enriched.filter((x) => x.status === "pending_review").length;
  // "Accept and next" goes to the next one still waiting, not just the next row.
  const after = queue.slice(place.index + 1).find((x) => x.status === "pending_review") ?? queue.find((x) => x.status === "pending_review" && x.id !== id) ?? null;

  return (
    <AdminPage
      width="reading"
      className="min-h-[calc(100dvh-var(--top-h)-var(--nav-h,0px))]"
      back={{ href: `/admin/submissions${keep}`, label: "Submissions" }}
      title={s.studentName}
      lead={
        <>
          {s.assignmentTitle}, {s.courseTitle}, {s.lessonTitle}
          {ist(s.submitted_at) ? `. Sent ${ist(s.submitted_at)}` : ""}
          {s.is_late ? ", late" : ""}
        </>
      }
      actions={
        <Link href={studentHref(s.user_id, { tab: "activity" })} className={link}>
          Open this student
        </Link>
      }
    >
      <ReviewOne
        key={id}
        id={id}
        viewerId={me.id}
        status={s.status}
        details={adminDetailsLine(findPatientDetailsBy(s.studentName, s.linkUrl ? null : s.text_content), s.submitted_at)}
        text={s.linkUrl && (s.kind === "linkedin" || s.kind === "link") ? null : s.text_content}
        linkUrl={s.linkUrl}
        note={s.note}
        audioPath={s.audio_storage_path}
        files={s.files.map((f) => ({ id: f.id as string, name: f.original_name as string, path: f.storage_path as string, format: (f.format as string | null) ?? null }))}
        earlierFiles={s.earlierFiles.map((f) => ({ id: f.id as string, name: f.original_name as string, path: f.storage_path as string, format: (f.format as string | null) ?? null }))}
        earlier={s.earlier}
        score={s.score}
        feedback={s.feedback}
        redoCount={s.redoCount}
        canWrite={isSuperAdmin(me)}
        listHref={`/admin/submissions${keep}`}
        prevHref={href(place.prevId)}
        nextHref={href(place.nextId)}
        nextWaitingHref={href(after?.id ?? null)}
        position={place.index + 1}
        total={place.total}
        left={toCheck ? `${toCheck} to check` : "Nothing left to check"}
      />
    </AdminPage>
  );
}
