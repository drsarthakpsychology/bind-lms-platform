import "server-only";

import { loadMyCourses as readMine } from "@/lib/course/mine";
import type { Profile } from "@/lib/auth/session";
import { lecturesHrefFor } from "./lectures-href";

export { lecturesHrefFor };

/**
 * The published courses this account sees under Lectures, in title order.
 * The same list as Home's (src/lib/course/mine.ts), read once for a page: roster
 * (lectures-only) students and an admin previewing the student side see
 * every published course; others see the courses their cohort or grants open.
 */
export async function loadMyCourses(userId: string, role: string, scope: string | null | undefined): Promise<{ id: string; title: string }[]> {
  return readMine({ id: userId, role: role as Profile["role"] }, role === "admin" || scope === "lectures_only" ? "lectures_only" : "full");
}

/** Where the Lectures tab should go for this account (never throws: on any error, the list page). */
export async function myLecturesHref(userId: string, role: string, scope: string | null | undefined): Promise<string> {
  try {
    return lecturesHrefFor(await loadMyCourses(userId, role, scope));
  } catch {
    return "/courses";
  }
}
