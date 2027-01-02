import { isSuperAdmin } from "@/lib/auth/guards";
import { loadLectureReview } from "@/lib/admin/submissions-review";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { REDO_NOTES, reviewTabOf } from "@/app/(dashboard)/admin/submissions/review-words";
import type { AdminLectureReview } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/submissions/lessons/:lessonId?tab=check|redo|accepted|rejected|notsent|all&q&cohort&page&pageSize : one lecture's task review (roster based), as on the website. */
export const GET = appRoute<{ lessonId: string }>({ auth: "admin" }, async ({ user, params, query }): Promise<AdminLectureReview> => {
  if (!uuid.safeParse(params.lessonId).success) throw new ApiFail("not_found");
  const tab = reviewTabOf(query.get("tab"));
  const r = await loadLectureReview(params.lessonId, {
    tab,
    q: (query.get("q") ?? "").slice(0, 100),
    cohort: (query.get("cohort") ?? "").slice(0, 200),
    page: Number(query.get("page")) || 1,
    pageSize: Number(query.get("pageSize")) || 50,
  });
  if (!r) throw new ApiFail("not_found");
  return {
    v: 1,
    lecture: r.lecture,
    task: r.task,
    stats: r.stats,
    counts: r.counts,
    tab: r.tab,
    items: r.page.items.map((x) => ({
      studentId: x.studentId,
      name: x.name,
      email: x.email,
      rollNumber: x.rollNumber,
      cohorts: x.cohorts,
      onRoster: x.onRoster,
      submissionId: x.submissionId,
      state: x.state,
      sentAt: x.sentAt,
      late: x.late,
      link: x.link,
      text: x.text,
      note: x.note,
      hasAudio: Boolean(x.audioPath),
      // Files are fetched by id (GET /admin/submissions/:id/files/:fileId); never a storage path.
      files: x.files.map((f) => ({ id: f.id, name: f.name, format: f.format })),
      ...(x.earlierFiles?.length ? { earlierFiles: x.earlierFiles.map((f) => ({ id: f.id, name: f.name, format: f.format })) } : {}),
      ...(x.earlier?.length ? { earlier: x.earlier } : {}),
      quiz: x.quiz,
      score: x.score,
      feedback: x.feedback,
      redoCount: x.redoCount,
      reviewedAt: x.reviewedAt,
      flags: x.flags,
    })),
    total: r.page.total,
    page: r.page.page,
    pageSize: r.page.pageSize,
    pages: r.page.pages,
    cohorts: r.cohorts,
    ready: r.ready,
    canWrite: isSuperAdmin(user.profile),
    redoNotes: [...REDO_NOTES],
  };
});
