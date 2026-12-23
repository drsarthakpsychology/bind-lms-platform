import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import { requestMemo } from "@/lib/app-api/context";
import { NO_ACCESS_DATA, type StudentAccess } from "./rules";
import { allRowsIn } from "@/lib/db/all-rows";
import { startsLater } from "./joining";

export type CohortRow = {
  id: string;
  name: string;
  course_id: string | null;
  starts_on: string | null;
  ends_on: string | null;
  status: "upcoming" | "active" | "ended";
  created_at: string;
};

/**
 * One person's lecture access: their cohorts, the lectures those cohorts can
 * watch, and any lecture given to them directly. Cached for the request.
 *
 * Read with the server key (the rules are enforced here, in server code).
 * If the cohort tables don't exist yet (the database file hasn't been run),
 * this returns "no cohorts", so the old rules keep working.
 */
export const loadStudentAccess = cache((userId: string): Promise<StudentAccess> => requestMemo(`cohorts:access:${userId}`, () => readStudentAccess(userId)));

/** Postgres "no such table" or PostgREST "not in the schema cache" (the cohort SQL not pasted yet). */
function missingTable(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = error.message ?? "";
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache|could not find/i.test(msg);
}

async function readStudentAccess(userId: string): Promise<StudentAccess> {
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { ...NO_ACCESS_DATA, status: "unavailable" };
  }
  const [{ data: members, error: mErr }, { data: grants, error: gErr }] = await Promise.all([
    admin.from("cohort_members").select("cohort_id, added_at").eq("user_id", userId),
    admin.from("lesson_grants").select("lesson_id").eq("user_id", userId),
  ]);
  if (mErr || gErr) {
    // Only a positively-identified missing table keeps the old rules; a real
    // read failure is "unavailable" (fail closed), never "no cohorts".
    const missing = (!mErr || missingTable(mErr)) && (!gErr || missingTable(gErr));
    return { ...NO_ACCESS_DATA, status: missing ? "missing" : "unavailable" };
  }
  const cohortIds = (members ?? []).map((m) => m.cohort_id as string);
  const cohortsByLesson = new Map<string, string[]>();
  // A batch they join later opens its lectures on their first day (it still counts as "has a batch").
  const open = (members ?? []).filter((m) => !startsLater(m.added_at as string | null, Date.now())).map((m) => m.cohort_id as string);
  if (open.length) {
    const { data: links, error: linkErr } = await allRowsIn(open, (c) => admin.from("lesson_cohorts").select("lesson_id, cohort_id").in("cohort_id", c).order("lesson_id").order("cohort_id"));
    if (linkErr) {
      return { cohortIds, cohortLessonIds: new Set(), grantedLessonIds: new Set((grants ?? []).map((g) => g.lesson_id as string)), cohortsByLesson, status: missingTable(linkErr) ? "missing" : "unavailable" };
    }
    for (const l of links ?? []) {
      const k = l.lesson_id as string;
      const list = cohortsByLesson.get(k);
      if (list) list.push(l.cohort_id as string);
      else cohortsByLesson.set(k, [l.cohort_id as string]);
    }
  }
  return {
    cohortIds,
    cohortLessonIds: new Set(cohortsByLesson.keys()),
    grantedLessonIds: new Set((grants ?? []).map((g) => g.lesson_id as string)),
    cohortsByLesson,
    status: "ready",
  };
}

/** The names of a person's cohorts, for "You're in Cohort 2" on their screens. */
export const loadMyCohorts = cache((userId: string): Promise<{ id: string; name: string }[]> => requestMemo(`cohorts:mine:${userId}`, () => readMyCohorts(userId)));

async function readMyCohorts(userId: string): Promise<{ id: string; name: string }[]> {
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.from("cohort_members").select("cohort_id, cohorts(id, name)").eq("user_id", userId);
    if (error) return [];
    return (data ?? [])
      .map((r) => (Array.isArray(r.cohorts) ? r.cohorts[0] : r.cohorts) as { id: string; name: string } | null)
      .filter((c): c is { id: string; name: string } => Boolean(c));
  } catch {
    return [];
  }
}

/**
 * Which of the given courses this person can open.
 * `legacyIds` are the courses the old rules allow (enrolled, or every
 * published course for lectures-only accounts). Cohort members instead see
 * the courses that hold at least one lecture they can watch.
 */
export async function visibleCourseIds(userId: string, isAdmin: boolean, publishedIds: string[], legacyIds: string[]): Promise<string[]> {
  if (isAdmin) return publishedIds;
  const a = await loadStudentAccess(userId);
  // A read failure (timeout, permission) must never widen access: answer nothing.
  if (a.status === "unavailable") return [];
  const allowed = new Set([...a.cohortLessonIds, ...a.grantedLessonIds]);
  // Only the known compatibility state (schema not installed, or truly no cohort) keeps the old rules.
  if (!a.cohortIds.length && !a.grantedLessonIds.size) return legacyIds;
  const fromLessons = new Set<string>();
  if (allowed.size) {
    const admin = createAdminClient();
    const { data } = await admin.from("lessons").select("course_id").in("id", [...allowed]);
    for (const r of data ?? []) fromLessons.add(r.course_id as string);
  }
  const base = a.cohortIds.length ? [] : legacyIds;
  return publishedIds.filter((id) => fromLessons.has(id) || base.includes(id));
}

/**
 * Everyone who shares a cohort with this person (them included), for boards
 * that must only show a student their own cohort. Null = they are in no
 * cohort (or the tables are missing): the caller keeps its old "everyone" list.
 */
export const loadCohortPeerIds = cache(async (userId: string): Promise<Set<string> | null> => {
  const a = await loadStudentAccess(userId);
  if (!a.cohortIds.length) return null;
  try {
    const admin = createAdminClient();
    const { data, error } = await allRowsIn(a.cohortIds, (c) => admin.from("cohort_members").select("user_id").in("cohort_id", c).order("cohort_id").order("user_id"));
    if (error) return null;
    return new Set([userId, ...(data ?? []).map((m) => m.user_id as string)]);
  } catch {
    return null;
  }
});
