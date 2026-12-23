import "server-only";
import { pickedDay } from "./joining";
import { isGone, type PersonState } from "@/lib/people/visible";
import { adminSight } from "@/lib/people/sight";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import type { CohortRow } from "./access";
import type { CourseCohortLite } from "./rules";
import { heldLectures, type HeldLecture } from "./held";
import { isTestCohort } from "@/lib/test-mode/rules";
import { allRows, allRowsIn } from "@/lib/db/all-rows";

export type CohortSummary = CohortRow & { members: number; lectures: number; detailsDone: number };

export type LessonLite = {
  id: string;
  title: string;
  week: number | null;
  order_index: number;
  status: string | null;
  course_id: string;
  course_title: string;
  /** Has a video or text (students can open it once unlocked). */
  playable: boolean;
  /** Its course is published. */
  coursePublished: boolean;
};

export type MemberRow = {
  userId: string;
  email: string;
  name: string | null;
  scope: string;
  status: string;
  signedIn: boolean;
  setUp: boolean;
  detailsDone: boolean;
  addedAt: string;
  /** The first day an admin picked; null when none was. */
  firstDay: string | null;
};

/** Every cohort with its member, lecture and details-filled counts. */
export async function loadCohortSummaries(): Promise<{ cohorts: CohortSummary[]; unassigned: number; tablesMissing: boolean }> {
  const admin = createAdminClient();
  const [{ data: cohorts, error }, { data: allMembers }, { data: links }, { data: details }, { data: students }] = await Promise.all([
    admin.from("cohorts").select("id, name, course_id, starts_on, ends_on, status, created_at").order("created_at", { ascending: true }),
    allRows(() => admin.from("cohort_members").select("cohort_id, user_id").order("cohort_id").order("user_id")),
    allRows(() => admin.from("lesson_cohorts").select("cohort_id").order("lesson_id").order("cohort_id")),
    allRows(() => admin.from("student_details").select("user_id, confirmed_at").order("user_id")),
    allRows(() => admin.from("profiles").select("id, email, is_test").eq("role", "student").order("id")),
  ]);
  if (error) return { cohorts: [], unassigned: 0, tablesMissing: true };
  const sight = await adminSight();
  const realCohorts = (cohorts ?? []).filter((c) => !isTestCohort(c) && !sight.hiddenCohorts.has(c.id as string));
  const done = new Set((details ?? []).filter((d) => d.confirmed_at).map((d) => d.user_id as string));
  const real = new Set((students ?? []).filter((s) => !sight.hiddenPeople.has(s.id as string)).map((s) => s.id as string));
  const members = (allMembers ?? []).filter((m) => real.has(m.user_id as string));
  const assigned = new Set((members ?? []).map((m) => m.user_id as string));
  return {
    tablesMissing: false,
    unassigned: [...real].filter((id) => !assigned.has(id)).length,
    cohorts: realCohorts.map((c) => {
      const mine = (members ?? []).filter((m) => m.cohort_id === c.id);
      return {
        ...(c as CohortRow),
        members: mine.length,
        detailsDone: mine.filter((m) => done.has(m.user_id as string)).length,
        lectures: (links ?? []).filter((l) => l.cohort_id === c.id).length,
      };
    }),
  };
}

/** All lectures, newest course last, in teaching order. */
export async function loadAllLessons(): Promise<LessonLite[]> {
  const admin = createAdminClient();
  const { data } = await allRows(() => admin.from("lessons").select("id, title, week, order_index, status, course_id, video_storage_path, description, courses(title, is_published)").order("order_index", { ascending: true }).order("id"));
  return (data ?? []).map((l) => {
    const c = (Array.isArray(l.courses) ? l.courses[0] : l.courses) as { title?: string; is_published?: boolean | null } | null;
    return {
      id: l.id as string,
      title: l.title as string,
      week: (l.week as number | null) ?? null,
      order_index: (l.order_index as number) ?? 0,
      status: (l.status as string | null) ?? null,
      course_id: l.course_id as string,
      course_title: c?.title ?? "Course",
      playable: Boolean(l.video_storage_path || l.description),
      coursePublished: c?.is_published !== false,
    };
  });
}

/**
 * Exactly which lectures one person holds right now (shared with their
 * cohorts, or given to them), with where each comes from. The admin access
 * screens on the website and in the app read this.
 */
export async function loadPersonLectures(userId: string): Promise<{ held: HeldLecture[]; cohorts: { id: string; name: string }[]; lessons: LessonLite[] }> {
  const admin = createAdminClient();
  const [lessons, { data: members, error: mErr }, { data: grants, error: gErr }] = await Promise.all([
    loadAllLessons(),
    admin.from("cohort_members").select("cohort_id").eq("user_id", userId),
    admin.from("lesson_grants").select("lesson_id").eq("user_id", userId),
  ]);
  if (mErr || gErr) throw new Error("Could not read this person's lectures.");
  const ids = [...new Set((members ?? []).map((m) => m.cohort_id as string))];
  const { data: rows, error: cErr } = ids.length ? await admin.from("cohorts").select("id, name").in("id", ids) : { data: [], error: null };
  if (cErr) throw new Error("Could not read this person's lectures.");
  const names = new Map((rows ?? []).map((c) => [c.id as string, String(c.name ?? "Cohort")]));
  const cohorts = ids.filter((id) => names.has(id)).map((id) => ({ id, name: names.get(id)! }));
  const links = new Map<string, string[]>();
  if (cohorts.length) {
    const { data, error } = await allRowsIn(
      cohorts.map((c) => c.id),
      (c) => admin.from("lesson_cohorts").select("lesson_id, cohort_id").in("cohort_id", c).order("cohort_id").order("lesson_id"),
    );
    if (error) throw new Error("Could not read this person's lectures.");
    for (const l of data ?? []) links.set(l.cohort_id as string, [...(links.get(l.cohort_id as string) ?? []), l.lesson_id as string]);
  }
  return { held: heldLectures({ lessons, myCohorts: cohorts, links, grants: (grants ?? []).map((g) => g.lesson_id as string) }), cohorts, lessons };
}

/** One cohort: its row, members and the lecture ids shared with it. */
export async function loadCohort(id: string) {
  const admin = createAdminClient();
  const { data: cohort } = await admin.from("cohorts").select("id, name, course_id, starts_on, ends_on, status, created_at").eq("id", id).maybeSingle();
  if (!cohort) return null;
  const [{ data: members }, { data: links }] = await Promise.all([
    allRows(() => admin.from("cohort_members").select("*").eq("cohort_id", id).order("user_id")),
    allRows(() => admin.from("lesson_cohorts").select("lesson_id").eq("cohort_id", id).order("lesson_id")),
  ]);
  const ids = (members ?? []).map((m) => m.user_id as string);
  const emptyRes = { data: [] as Record<string, unknown>[] };
  const [{ data: profiles }, { data: details }] = ids.length
    ? await Promise.all([
        // In batches: a whole cohort's ids do not fit in one request address.
        allRowsIn(ids, (c) => admin.from("profiles").select("id, email, name, scope, status, block_reason, active_session_token, is_test").in("id", c).order("id")),
        allRowsIn(ids, (c) => admin.from("student_details").select("user_id, confirmed_at").in("user_id", c).order("user_id")),
      ])
    : [emptyRes, emptyRes];
  const emails = (profiles ?? []).map((p) => String(p.email ?? ""));
  const { data: invites } = await allRowsIn(emails, (c) => admin.from("credential_invites").select("email, setup_completed_at").in("email", c).order("email"));
  const setUp = new Set((invites ?? []).filter((i) => i.setup_completed_at).map((i) => String(i.email)));
  const done = new Set((details ?? []).filter((d) => d.confirmed_at).map((d) => String(d.user_id)));
  const byId = new Map((profiles ?? []).map((p) => [String(p.id), p]));
  const hiddenIds = new Set((profiles ?? []).filter((p) => isGone(p as PersonState)).map((p) => String(p.id)));
  const rows: MemberRow[] = (members ?? [])
    .filter((m) => !hiddenIds.has(m.user_id as string))
    .map((m) => {
      const p = byId.get(m.user_id as string);
      const email = String(p?.email ?? "");
      return {
        userId: m.user_id as string,
        email,
        name: (p?.name as string | null) ?? null,
        scope: String(p?.scope ?? "full"),
        status: String(p?.status ?? "active"),
        signedIn: Boolean(p?.active_session_token),
        setUp: setUp.has(email) || Boolean(p?.active_session_token),
        detailsDone: done.has(m.user_id as string),
        addedAt: m.added_at as string,
        firstDay: pickedDay(m as { added_at?: string | null; first_day?: string | null }),
      };
    })
    .sort((a, b) => a.email.localeCompare(b.email));
  return { cohort: cohort as CohortRow, members: rows, lessonIds: new Set((links ?? []).map((l) => l.lesson_id as string)) };
}

/** One person's access and details, for the admin "access" page. */
export async function loadPersonAccess(userId: string) {
  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("id, email, name, role, scope, status, block_reason, mobile_number, created_at").eq("id", userId).maybeSingle();
  if (!profile) return null;
  const [{ data: members }, { data: grants }, { data: details }] = await Promise.all([
    admin.from("cohort_members").select("cohort_id").eq("user_id", userId),
    admin.from("lesson_grants").select("lesson_id").eq("user_id", userId),
    admin.from("student_details").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  return {
    profile,
    cohortIds: new Set((members ?? []).map((m) => m.cohort_id as string)),
    grantIds: new Set((grants ?? []).map((g) => g.lesson_id as string)),
    details: details as Record<string, string | null> | null,
  };
}

export type CourseCohorts = {
  /** False when the cohort tables aren't in the database yet. */
  ready: boolean;
  /** This course's cohorts, oldest first (made for it, or sharing any of its lectures). */
  cohorts: CourseCohortLite[];
  /** Lecture id -> ids of this course's cohorts it is shared with. */
  links: Map<string, string[]>;
};

/**
 * One course's cohorts and which of its lectures each can watch. Admin
 * screens only (read with the server key). Cached for the request.
 */
export const loadCourseCohorts = cache(async (courseId: string): Promise<CourseCohorts> => {
  const admin = createAdminClient();
  const [cohortsRes, { data: lessons }] = await Promise.all([
    admin.from("cohorts").select("id, name, status, course_id, created_at").order("created_at", { ascending: true }),
    allRows(() => admin.from("lessons").select("id").eq("course_id", courseId).order("id")),
  ]);
  if (cohortsRes.error) return { ready: false, cohorts: [], links: new Map() };
  const lessonIds = (lessons ?? []).map((l) => l.id as string);
  const { data: shared } = await allRowsIn(lessonIds, (c) => admin.from("lesson_cohorts").select("lesson_id, cohort_id").in("lesson_id", c).order("lesson_id").order("cohort_id"));
  const sharing = new Set((shared ?? []).map((s) => s.cohort_id as string));
  const sight = await adminSight();
  // Lectures reach every running batch, so one that is only unticked in "Batches I see" still counts here ("all cohorts" must mean all). Only ended ones stay out.
  const leftOut = new Set(sight.batches.filter((b) => b.ended && !b.seen).map((b) => b.id));
  const rows = (cohortsRes.data ?? []).filter((c) => !isTestCohort(c) && !leftOut.has(c.id as string) && (c.course_id === courseId || sharing.has(c.id as string)));
  const ids = new Set(rows.map((c) => c.id as string));
  const links = new Map<string, string[]>();
  for (const l of shared ?? []) {
    const cid = l.cohort_id as string;
    if (!ids.has(cid)) continue;
    const k = l.lesson_id as string;
    links.set(k, [...(links.get(k) ?? []), cid]);
  }
  return {
    ready: true,
    cohorts: rows.map((c) => ({ id: c.id as string, name: c.name as string, status: String(c.status ?? "upcoming") })),
    links,
  };
});
