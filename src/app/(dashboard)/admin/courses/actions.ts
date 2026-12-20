"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { guardedDelete } from "@/lib/admin/delete-guard";

export type CreateCourseState = { error: string | null };

export async function createCourse(
  _prevState: CreateCourseState,
  formData: FormData,
): Promise<CreateCourseState> {
  if (!(await requireSuperAdmin())) return { error: "Not authorized." };

  const title = String(formData.get("title") ?? "").trim();
  const isPublished = formData.get("isPublished") === "on";

  if (!title) return { error: "Title is required." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .insert({ title, is_published: isPublished });

  if (error) return { error: "The course was not made. Try again in a minute." };

  revalidatePath("/admin/courses");
  return { error: null };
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
