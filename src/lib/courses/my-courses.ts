import "server-only";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import { visibleCourseIds } from "@/lib/cohorts/access";
import { lecturesHrefFor } from "./lectures-href";

export { lecturesHrefFor };

/**
 * The published courses this account sees under Lectures, in title order.
 * Same rules as Home: roster (lectures-only) students and an admin previewing
 * the student side see every published course; others see the courses
 * their cohort or grants open. Cached per request, so the menu and the page
 * share one read.
 */
export const loadMyCourses = cache(async (userId: string, role: string, scope: string | null | undefined): Promise<{ id: string; title: string }[]> => {
  const isAdmin = role === "admin";
  const lecturesOnly = isAdmin || scope === "lectures_only";
  const supabase = await createClient();
  const [{ data: courses }, { data: enrollments }] = await Promise.all([
    supabase.from("courses").select("id, title").eq("is_published", true).order("title", { ascending: true }),
    supabase.from("course_enrollments").select("course_id").eq("user_id", userId),
  ]);
  const enrolled = new Set((enrollments ?? []).map((e) => e.course_id));
  const legacy = lecturesOnly ? (courses ?? []) : (courses ?? []).filter((c) => enrolled.has(c.id));
  const visible = new Set(await visibleCourseIds(userId, isAdmin, (courses ?? []).map((c) => c.id), legacy.map((c) => c.id)));
  return (courses ?? []).filter((c) => visible.has(c.id));
});

/** Where the Lectures tab should go for this account (never throws: on any error, the list page). */
export async function myLecturesHref(userId: string, role: string, scope: string | null | undefined): Promise<string> {
  try {
    return lecturesHrefFor(await loadMyCourses(userId, role, scope));
  } catch {
    return "/courses";
  }
}
