"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { guardedDelete } from "@/lib/admin/delete-guard";

export type CreateCourseState = { error: string | null; id?: string | null };

/**
 * Make a course and answer its id. The website's form and the app's
 * "New course" both come here. Super Admin only.
 */
export async function createCourseRecord(title: string, isPublished: boolean): Promise<{ error: string | null; id?: string }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const clean = String(title ?? "").trim();
  if (!clean) return { error: "Title is required." };
  if (clean.length > 200) return { error: "Keep the course name under 200 letters." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .insert({ title: clean, is_published: Boolean(isPublished) })
    .select("id")
    .single();

  if (error || !data) return { error: "The course was not made. Try again in a minute." };

  revalidatePath("/admin/courses");
  return { error: null, id: String((data as { id: string }).id) };
}

export async function createCourse(
  _prevState: CreateCourseState,
  formData: FormData,
): Promise<CreateCourseState> {
  const r = await createCourseRecord(String(formData.get("title") ?? ""), formData.get("isPublished") === "on");
  return { error: r.error, id: r.id ?? null };
}

export async function setCoursePublished(
  courseId: string,
  isPublished: boolean,
): Promise<{ error: string | null }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .update({ is_published: isPublished })
    .eq("id", courseId);

  if (error) return { error: "Not saved. Try again in a minute." };

  revalidatePath("/admin/courses");
  revalidatePath(`/admin/courses/${courseId}`);
  return { error: null };
}

export async function deleteCourse(courseId: string): Promise<{ error: string | null }> {
  try {
    const me = await requireSuperAdmin();
    if (!me) return { error: "Not authorized." };

    // Admin delete through the service-role client: the anon client's DELETE
    // is RLS-filtered to 0 rows while still returning 204 (no error), so the
    // course silently "came back" on refresh. The admin client actually deletes.
    // The guard refuses while any student hand-in sits under the course (the
    // database would cascade them away) and records the delete.
    const r = await guardedDelete(createAdminClient(), "course", courseId, {
      failed: "Could not delete the course.",
      actor: { id: me.id, email: me.email },
    });
    if (r.error) return r;

    revalidatePath("/admin/courses");
    revalidatePath("/dashboard");
    return { error: null };
  } catch {
    return { error: "Could not delete the course." };
  }
}

/** Rename a course. Admin only. */
export async function renameCourse(
  courseId: string,
  title: string,
): Promise<{ error: string | null }> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };
  const clean = title.trim();
  if (!clean) return { error: "Course title can't be empty." };

  const supabase = await createClient();
  const { error } = await supabase.from("courses").update({ title: clean }).eq("id", courseId);
  if (error) return { error: "The name was not changed. Try again in a minute." };

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath("/admin/courses");
  return { error: null };
}
