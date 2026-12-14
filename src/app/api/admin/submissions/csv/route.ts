import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { loadCourseTaskStats, loadLectureRowsAll } from "@/lib/admin/submissions-review";
import { fileSlug, reviewCsv } from "@/app/(dashboard)/admin/submissions/review-csv";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * GET /api/admin/submissions/csv?lesson=<id> (or ?course=<id>): the lecture
 * task spreadsheet, one row per roster student including Not sent, with
 * marks and feedback. Any admin (the review page shows the same to view-only
 * admins).
 */
export async function GET(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  const url = new URL(req.url);
  const lesson = url.searchParams.get("lesson");
  const course = url.searchParams.get("course");
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

  let csv: string;
  let name: string;
  try {
    if (lesson && UUID.test(lesson)) {
      const r = await loadLectureRowsAll(lesson);
      if (!r) return NextResponse.json({ error: "This lecture has no task." }, { status: 404 });
      const lec = { courseTitle: r.lecture.courseTitle, lectureTitle: r.lecture.title, kindLabel: r.task.kindLabel, maxMarks: r.task.maxMarks };
      csv = reviewCsv(r.rows.map((row) => ({ lecture: lec, row })));
      name = `task-${fileSlug(r.lecture.title)}-${today}.csv`;
    } else if (course && UUID.test(course)) {
      const r = await loadCourseTaskStats(course, { withRows: true });
      if (!r) return NextResponse.json({ error: "No such course." }, { status: 404 });
      csv = reviewCsv(r.rows.map((x) => ({ lecture: { courseTitle: r.course.title, lectureTitle: x.lectureTitle, kindLabel: x.task.kindLabel, maxMarks: x.task.maxMarks }, row: x.row })));
      name = `tasks-${fileSlug(r.course.title)}-${today}.csv`;
    } else {
      return NextResponse.json({ error: "Choose a lecture or a course." }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "The task list could not be loaded." }, { status: 503 });
  }
  return new NextResponse("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
