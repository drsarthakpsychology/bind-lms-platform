import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";

/**
 * Shared bits of the course builder routes. Every write goes through the
 * website's own server action (src/app/(dashboard)/admin/courses), which runs
 * its own Super Admin check as the app user; these only turn its plain
 * `{ error }` into the app's error shape.
 */

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function idOrNotFound(raw: unknown): string {
  const id = String(raw ?? "");
  if (!UUID.test(id)) throw new ApiFail("not_found");
  return id;
}

/** The website action's plain error as the app's error. The words are shown as they are. */
export function failFrom(error: string): never {
  if (/not authori[sz]ed|only a super admin/i.test(error)) throw new ApiFail("forbidden", error);
  if (/deleted|not there|no task on this/i.test(error)) throw new ApiFail("not_found", error);
  throw new ApiFail("bad_request", error);
}

/** The course a lecture belongs to (the website's actions take both). */
export async function courseOfLesson(lessonId: string): Promise<string> {
  const { data, error } = await createAdminClient().from("lessons").select("course_id").eq("id", lessonId).maybeSingle();
  if (error) throw new ApiFail("server_error");
  const courseId = (data as { course_id?: string } | null)?.course_id;
  if (!courseId) throw new ApiFail("not_found", "That lecture is not there any more. Pull down to refresh.");
  return String(courseId);
}

/** The course exists (a write to a deleted course gets a plain answer). */
export async function assertCourse(courseId: string): Promise<void> {
  const { data, error } = await createAdminClient().from("courses").select("id").eq("id", courseId).maybeSingle();
  if (error) throw new ApiFail("server_error");
  if (!data) throw new ApiFail("not_found", "That course is not there any more. Pull down to refresh.");
}
