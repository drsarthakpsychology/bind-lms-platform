import "server-only";
import { loadAllLessons, loadPersonLectures, type LessonLite } from "@/lib/cohorts/admin-data";
import { closedWhy } from "@/lib/cohorts/held";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { ApiFail } from "./respond";
import type { AdminCohortLectures, AdminLectureItem, AdminPersonLectures } from "./contract";

/**
 * The app's lecture sharing screens. The lists come from the same readers
 * the website's access pages use (src/lib/cohorts/admin-data.ts and held.ts),
 * so the app and the website always show the same lectures and counts.
 */

function item(l: LessonLite): AdminLectureItem {
  return { id: l.id, title: l.title, courseId: l.course_id, courseTitle: l.course_title, week: l.week, state: closedWhy(l) ?? "open" };
}

export async function cohortLectures(cohortId: string, canWrite: boolean): Promise<AdminCohortLectures> {
  if (!/^[0-9a-f-]{36}$/i.test(cohortId)) throw new ApiFail("not_found");
  const admin = createAdminClient();
  const [{ data: cohort }, lessons, links] = await Promise.all([
    admin.from("cohorts").select("id, name").eq("id", cohortId).maybeSingle(),
    loadAllLessons(),
    allRows(() => admin.from("lesson_cohorts").select("lesson_id").eq("cohort_id", cohortId).order("lesson_id")),
  ]);
  if (!cohort) throw new ApiFail("not_found");
  if (links.error) throw new ApiFail("server_error", "Could not read this cohort's lectures. Try again.");
  const shared = new Set((links.data ?? []).map((l) => l.lesson_id as string));
  const items = lessons.map((l) => ({ ...item(l), shared: shared.has(l.id) }));
  return { v: 1, cohortId, cohortName: String(cohort.name ?? "Cohort"), canWrite, sharedCount: items.filter((i) => i.shared).length, items };
}

export async function personLectures(userId: string, canWrite: boolean): Promise<AdminPersonLectures> {
  if (!/^[0-9a-f-]{36}$/i.test(userId)) throw new ApiFail("not_found");
  const { data: profile } = await createAdminClient().from("profiles").select("id").eq("id", userId).maybeSingle();
  if (!profile) throw new ApiFail("not_found");
  let read: Awaited<ReturnType<typeof loadPersonLectures>>;
  try {
    read = await loadPersonLectures(userId);
  } catch {
    throw new ApiFail("server_error", "Could not read this person's lectures. Try again.");
  }
  const byId = new Map(read.lessons.map((l) => [l.id, l]));
  const heldIds = new Set(read.held.map((h) => h.id));
  return {
    v: 1,
    userId,
    canWrite,
    cohorts: read.cohorts,
    openCount: read.held.filter((h) => h.open).length,
    held: read.held.map((h) => ({ ...item(byId.get(h.id)!), fromCohorts: h.fromCohorts, given: h.given })),
    others: read.lessons.filter((l) => !heldIds.has(l.id)).map(item),
  };
}
