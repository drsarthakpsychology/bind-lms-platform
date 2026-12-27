import "server-only";
import type { Profile } from "@/lib/auth/session";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { canAccessLesson } from "@/lib/enrollment";
import { loadStudentAccess } from "@/lib/cohorts/access";
import { canWatch, filterLessons } from "@/lib/cohorts/rules";
import { lessonClosed } from "@/lib/course/lesson-open";
import { lectureNeighbours } from "@/lib/course/lecture-order";
import { taskDb, taskForLessonAfterGate, type AssignmentView } from "@/lib/course/assignment";

/**
 * One lecture for a student screen outside the website (the mobile app's
 * lecture detail). The same rules as the website's lecture page:
 *  - canAccessLesson (published, enrolment or lectures-only, cohorts);
 *  - a `hidden` lecture does not exist for a student, a `live` one is locked;
 *  - the lecture list, Previous and Next only hold lectures this person can watch;
 *  - only published assignments are shown to a student.
 *
 * The task and the materials are read with the server key AFTER the gate:
 * their table rules still ask for a course enrolment row, which students in
 * a cohort often do not have.
 */
export type LectureMaterial = {
  id: string;
  title: string;
  kind: string;
  format: string | null;
  size_bytes: number | null;
  url: string | null;
  storage_path: string | null;
  lesson_id: string | null;
  week: number | null;
};

export type LectureView = {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string | null;
  week: number;
  number: number | null;
  hasVideo: boolean;
  durationSeconds: number | null;
  watchedSeconds: number;
  completed: boolean;
  requiresAssignment: boolean;
  /** The lecture's task (a student sees only a published one). `maxScore` mirrors `maxMarks` for older readers. */
  assignment: (AssignmentView & { maxScore: number | null }) | null;
  materials: LectureMaterial[];
  prev: { id: string; title: string } | null;
  next: { id: string; title: string } | null;
};

export type LectureLoad = { ok: true; lecture: LectureView } | { ok: false; reason: "not_found" | "forbidden" | "locked" };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function loadLecture(profile: Profile, lessonId: string): Promise<LectureLoad> {
  if (!UUID_RE.test(lessonId)) return { ok: false, reason: "not_found" };
  const gate = await canAccessLesson(lessonId);
  // Theirs, but not open: "coming soon" is locked, a hidden one does not exist.
  if (gate.closed) return { ok: false, reason: gate.closed === "live" ? "locked" : "not_found" };
  if (!gate.ok || !gate.courseId) return { ok: false, reason: gate.courseId ? "forbidden" : "not_found" };
  const courseId = gate.courseId;
  const isAdmin = profile.role === "admin";

  const supabase = await createClient();
  const [{ data: lesson }, { data: course }, { data: courseLessonsAll }, { data: progress }] = await Promise.all([
    supabase.from("lessons").select("id, title, description, requires_assignment, course_id, video_storage_path, status, week").eq("id", lessonId).single(),
    supabase.from("courses").select("id, title").eq("id", courseId).single(),
    supabase.from("lessons").select("id, title, order_index, video_storage_path, week, status").eq("course_id", courseId).order("order_index", { ascending: true }),
    supabase.from("progress").select("watched_seconds, is_completed").eq("user_id", profile.id).eq("lesson_id", lessonId).maybeSingle(),
  ]);

  if (!lesson || lesson.course_id !== courseId) return { ok: false, reason: "not_found" };

  const access = await loadStudentAccess(profile.id);
  if (!isAdmin) {
    if (lesson.status === "hidden" || !canWatch(access, lessonId, true)) return { ok: false, reason: "not_found" };
    if (lesson.status === "live") return { ok: false, reason: "locked" };
  }

  // Past the gate: the task and the materials (server key, see above).
  const db = await taskDb();
  const [shown, { data: materialsAll }] = await Promise.all([
    taskForLessonAfterGate(lessonId, courseId, profile.id, isAdmin),
    db
      .from("materials")
      .select("id, title, kind, format, size_bytes, url, storage_path, sort_order, lesson_id, week, course_id")
      .or(`lesson_id.eq.${lessonId},course_id.eq.${courseId}`)
      .order("sort_order", { ascending: true }),
  ]);

  const courseLessons = filterLessons(access, courseLessonsAll ?? [], true, isAdmin);
  const visibleLessonIds = new Set(courseLessons.filter((l) => isAdmin || !lessonClosed(l.status)).map((l) => l.id));
  // Only this course's materials, and only those of lectures this person can see and that are open.
  const materials = ((materialsAll ?? []) as (LectureMaterial & { course_id?: string | null })[])
    .filter((m) => m.course_id === courseId || m.lesson_id === lessonId)
    .filter((m) => !m.lesson_id || m.lesson_id === lessonId || visibleLessonIds.has(m.lesson_id))
    .map((m): LectureMaterial => ({ id: m.id, title: m.title, kind: m.kind, format: m.format, size_bytes: m.size_bytes, url: m.url, storage_path: m.storage_path, lesson_id: m.lesson_id, week: m.week }));
  const { playable, index, prev, next } = lectureNeighbours(courseLessons, lessonId);

  let durationSeconds: number | null = null;
  try {
    const { data } = await createAdminClient().from("media_assets").select("duration_seconds").eq("lesson_id", lessonId).maybeSingle();
    const d = Number(data?.duration_seconds);
    durationSeconds = Number.isFinite(d) && d > 0 ? Math.round(d) : null;
  } catch {
    durationSeconds = null;
  }

  return {
    ok: true,
    lecture: {
      id: lesson.id,
      courseId,
      courseTitle: course?.title ?? "Course",
      title: lesson.title ?? "Lecture",
      description: lesson.description ?? null,
      week: (lesson as { week?: number | null }).week ?? 1,
      number: index >= 0 && playable.length > 0 ? index + 1 : null,
      hasVideo: Boolean(lesson.video_storage_path),
      durationSeconds,
      watchedSeconds: Number(progress?.watched_seconds) || 0,
      completed: Boolean(progress?.is_completed),
      requiresAssignment: Boolean(lesson.requires_assignment),
      assignment: shown ? { ...shown, maxScore: shown.maxMarks } : null,
      materials,
      prev: prev ? { id: prev.id, title: prev.title } : null,
      next: next ? { id: next.id, title: next.title } : null,
    },
  };
}
