import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { UpLink } from "@/components/navigation/way-back";
import { ArrowLeft, ArrowRight, ChevronLeft } from "lucide-react";

import { getSession } from "@/lib/auth/session";
import { taskDb } from "@/lib/course/assignment";
import { mayOpenCourseContent } from "@/lib/course/content-access";
import { cleanMaterialTitle } from "@/lib/media/title";
import { loadStudentAccess } from "@/lib/cohorts/access";
import { handoutOpen, oldLectureRule } from "@/lib/course/lecture-access";
import { MaterialViewer } from "./viewer";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";

/**
 * Dedicated material viewer: `/courses/:courseId/materials/:materialId`.
 *
 * Full-height, minimal chrome. The content type (PDF/audio/image/slides/link)
 * picks the client viewer. Header carries the material title, a back link, and
 * prev/next navigation through the same course's materials.
 */
export default async function MaterialViewerPage({
  params,
}: {
  params: Promise<{ courseId: string; materialId: string }>;
}) {
  const { courseId, materialId } = await params;
  // Malformed ids → PostgREST 400, not a clean 404 (see the lesson page guard).
  if (!/^[0-9a-f-]{36}$/i.test(courseId) || !/^[0-9a-f-]{36}$/i.test(materialId)) {
    notFound();
  }
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const { profile } = session;

  // Handouts are read with the server key: their table rule still asks for an
  // enrolment row that students in a cohort often lack. Nothing is shown
  // unless the shared rule (mayOpenCourseContent) lets this person open it.
  const supabase = await taskDb();

  // Forensic watermark label: the viewer's own identity, so any screenshot of
  // the material is traceable to the account that took it.
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const watermarkLabel = `${profile.email ?? "unknown"} · ${profile.id.slice(0, 8)} · ${ip}`;

  const [{ data: material }, { data: allCourseMaterials }] = await Promise.all([
    supabase
      .from("materials")
      .select("id, course_id, lesson_id, title, kind, format, size_bytes, url, lessons(title, status)")
      .eq("id", materialId)
      .single(),
    supabase
      .from("materials")
      .select("id, title, kind, lesson_id, lessons(status)")
      .eq("course_id", courseId)
      .order("sort_order", { ascending: true }),
  ]);

  if (!material) notFound();

  // Guard: the material must belong to this course.
  if (material.course_id !== courseId) notFound();

  // Cohorts: a material on a lecture this person can't watch doesn't exist for
  // them, and prev/next skips those too. Lectures with no cohort rules apply
  // the old rule (the course layout already checked it).
  // The old rule (enrolment or lectures-only) is worked out, never assumed, so
  // a student with only a single-lecture grant sees only that lecture's
  // handouts (and course-wide ones) here and in Previous / Next.
  const isAdmin = profile.role === "admin";
  const access = isAdmin ? null : await loadStudentAccess(profile.id);
  const oldRule = isAdmin ? true : await oldLectureRule(profile, courseId);
  const canSee = (m: { lesson_id: string | null; lessons: unknown }) => {
    const l = (Array.isArray(m.lessons) ? m.lessons[0] : m.lessons) as { status?: string | null } | null | undefined;
    return !access || handoutOpen(access, oldRule, isAdmin, m.lesson_id, l?.status);
  };
  if (!canSee(material)) notFound();
  if (profile.role !== "admin") {
    const may = await mayOpenCourseContent(profile, { courseId, coursePublished: true, lessonId: material.lesson_id ?? null });
    if (may !== true) notFound();
  }

  const ordered = (allCourseMaterials ?? []).filter(canSee);
  const idx = ordered.findIndex((m) => m.id === materialId);
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;

  const lesson = Array.isArray(material.lessons) ? material.lessons[0] : material.lessons;
  // Back target: the lesson that owns this material, else the course page.
  const backHref = material.lesson_id
    ? `/courses/${courseId}/lessons/${material.lesson_id}?tab=materials`
    : `/courses/${courseId}`;
  const backLabel = material.lesson_id
    ? (lesson?.title ?? "Lesson")
    : "Course materials";

  return (
    <div className="flex h-full min-h-[calc(100dvh-var(--top-h))] flex-col">
      {/* Minimal header: the shell top bar is hidden on this drill-down, so
          the header owns the notch inset (T66). */}
      <header
        className="flex items-center justify-between gap-2 border-b-2 border-border bg-card px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:px-4"
      >
        <div className="flex min-w-0 items-center gap-2">
          <UpLink
            href={backHref}
            aria-label={`Back to ${backLabel}`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md border-2 border-border bg-background px-2.5 text-sm font-medium text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px"
          >
            <ChevronLeft className="size-4 shrink-0" aria-hidden />
            <span className="max-w-28 truncate">{backLabel}</span>
          </UpLink>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-small font-semibold text-foreground">
              {cleanMaterialTitle(material.title)}
            </span>
            {ordered.length > 1 ? (
              <span className="block text-caption text-muted-foreground">
                Material {idx + 1} of {ordered.length}
              </span>
            ) : null}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {prev && (
            <Link
              href={`/courses/${courseId}/materials/${prev.id}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border-2 border-border bg-background px-2.5 text-sm font-medium text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px"
              aria-label={`Previous: ${prev.title}`}
              title={prev.title}
            >
              <ArrowLeft className="size-4" aria-hidden />
            </Link>
          )}
          {next && (
            <Link
              href={`/courses/${courseId}/materials/${next.id}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md border-2 border-border bg-background px-2.5 text-sm font-medium text-foreground transition-[transform,translate,scale,box-shadow] hover:bg-accent active:translate-y-px"
              aria-label={`Next: ${next.title}`}
              title={next.title}
            >
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </header>

      {/* Full-height content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <MaterialViewer
          materialId={material.id}
          courseId={courseId}
          kind={material.kind}
          format={material.format}
          url={material.url}
          title={cleanMaterialTitle(material.title)}
          watermarkLabel={watermarkLabel}
        />
      </div>
    </div>
  );
}
