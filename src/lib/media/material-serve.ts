import "server-only";
import type { Profile } from "@/lib/auth/session";
import { streamFile, contentTypeForKind, type StreamedFile } from "@/lib/media/deliver";
import { getMaterialStreamVerdict, setMaterialStreamVerdict, type MaterialStreamVerdict } from "@/lib/media/material-stream-cache";

/**
 * Authorise and stream one course material for a signed-in caller. Shared by
 * the website's GET /api/media/materials/:id and the mobile app's
 * GET /api/app/v1/materials/:id/file. Callers do their own sign-in, origin and
 * rate-limit checks first.
 */
export type MaterialServed = { ok: true; file: StreamedFile } | { ok: false; status: number; error: string };

export async function serveMaterial(profile: NonNullable<Profile>, materialId: string, range: string | null): Promise<MaterialServed> {
  // Hot path: one combined authz + resolution read per (viewer, material),
  // cached for 5 minutes: the video proxy's verdict-cache pattern.
  let verdict = getMaterialStreamVerdict(profile.id, materialId);
  if (!verdict) {
    verdict = await resolveMaterial(profile, materialId);
    // A check that could not be made (503) is not remembered: the next try asks again.
    if (verdict.ok || verdict.status !== 503) setMaterialStreamVerdict(profile.id, materialId, verdict);
  }

  if (!verdict.ok) {
    return { ok: false, status: verdict.status ?? 403, error: verdict.reason };
  }

  const contentType = contentTypeForKind(verdict.file.kind, verdict.file.format);
  const file = await streamFile(verdict.file.provider, verdict.file.bucket, verdict.file.storage_path, range, contentType);
  if (!file) {
    return { ok: false, status: 404, error: "This material couldn't be loaded." };
  }
  return { ok: true, file };
}

/** The material row the checks read (also what the app's material screen shows). */
export type MaterialRow = {
  id: string;
  title: string | null;
  kind: string;
  format: string | null;
  size_bytes: number | null;
  url: string | null;
  storage_path: string | null;
  provider: string | null;
  bucket: string | null;
  course_id: string;
  lesson_id: string | null;
  week: number | null;
};

/**
 * May this person open this material? One read for the row (with its course
 * embed), then the shared content rule (mayOpenCourseContent: cohorts,
 * grants, enrolment, lectures-only; a material on one lecture follows that
 * lecture). The row is read with the server key because the materials table
 * rule still asks for an enrolment row that students in a cohort often lack;
 * nothing from it is answered unless the rule says yes.
 */
export async function checkMaterial(
  profile: NonNullable<Profile>,
  materialId: string,
): Promise<{ ok: true; material: MaterialRow } | { ok: false; reason: string; status?: number }> {
  const { taskDb } = await import("@/lib/course/assignment");
  const db = await taskDb();

  const { data: material } = await db
    .from("materials")
    .select("id, title, kind, format, size_bytes, url, storage_path, provider, bucket, course_id, lesson_id, week, courses!inner(is_published)")
    .eq("id", materialId)
    .single();

  if (!material) return { ok: false, reason: "Material not found.", status: 404 };

  if (profile.role !== "admin") {
    const course = (Array.isArray(material.courses) ? material.courses[0] : material.courses) as { is_published?: boolean } | null;
    if (!course?.is_published) return { ok: false, reason: "This course isn't published." };
    const { mayOpenCourseContent } = await import("@/lib/course/content-access");
    const may = await mayOpenCourseContent(profile, { courseId: material.course_id as string, coursePublished: true, lessonId: (material.lesson_id as string | null) ?? null });
    if (may === "retry") return { ok: false, reason: "Couldn't check your access. Try again.", status: 503 };
    if (!may) return { ok: false, reason: material.lesson_id ? "This material isn't part of your lectures." : "You aren't enrolled in this course." };
  }
  const { courses: _course, ...row } = material as typeof material & { courses: unknown };
  void _course;
  return { ok: true, material: row as unknown as MaterialRow };
}

/** The verdict the byte stream is cached on. */
export async function resolveMaterial(
  profile: NonNullable<Profile>,
  materialId: string,
): Promise<MaterialStreamVerdict> {
  const checked = await checkMaterial(profile, materialId);
  if (!checked.ok) return { ok: false, reason: checked.reason, ...(checked.status === 404 ? {} : checked.status ? { status: checked.status } : {}) };
  const material = checked.material;

  if (material.kind === "link" || !material.storage_path) {
    return { ok: false, reason: "This material has no file.", status: 404 };
  }

  return {
    ok: true,
    file: {
      kind: material.kind,
      format: material.format,
      storage_path: material.storage_path,
      provider: material.provider === "r2" ? "r2" : "supabase",
      bucket: material.bucket ?? "materials",
    },
  };
}
