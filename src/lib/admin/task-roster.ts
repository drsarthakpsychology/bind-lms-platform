import "server-only";
import { startsLater } from "@/lib/cohorts/joining";
import { adminSight } from "@/lib/people/sight";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { decideContentAccess } from "@/lib/course/content-rules";
import { loadHiddenIds, loadRemovedIds } from "@/lib/people/hidden-ids";
import type { StudentAccess } from "@/lib/cohorts/rules";

/**
 * Who a lecture's task is for: the students who can watch that lecture now.
 *
 * Read with the server key, so every caller must check who is asking first
 * (an admin check, or a server job). The rule for "can watch" is the engine's
 * own (decideContentAccess in src/lib/course/content-rules.ts), applied to
 * each candidate in bulk: members of cohorts the lecture is shared with,
 * people it was given to directly, enrolled students with no cohort, and
 * lectures-only accounts. Blocked, removed, test and robot accounts are left
 * out, and only people with the student role count.
 */
export type RosterStudent = {
  id: string;
  name: string | null;
  email: string | null;
  rollNumber: string | null;
  cohorts: string[];
};

export type TaskRosterPage = {
  students: RosterStudent[];
  /** Everyone on the roster, not just this page. */
  total: number;
  /** 1-based. */
  page: number;
  pageSize: number;
};

type Row = Record<string, unknown>;

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

/**
 * The whole roster of one lecture, sorted by name then id. Empty when the lecture or its course is not there or not published.
 * This is every student the task is for, so notices and reminders use it as it is. `seenOnly`
 * is for admin SCREENS: it leaves out the batches the admin unticked in "Batches I see".
 */
export async function loadTaskRosterAll(lessonId: string, opts: { seenOnly?: boolean } = {}): Promise<RosterStudent[]> {
  const admin = createAdminClient();
  const { data: lesson } = await admin.from("lessons").select("id, course_id").eq("id", lessonId).maybeSingle();
  const courseId = str((lesson as Row | null)?.course_id);
  if (!courseId) return [];
  const { data: course } = await admin.from("courses").select("id, is_published").eq("id", courseId).maybeSingle();
  if (!(course as Row | null)?.is_published) return [];

  const [links, grants, enrolled, lecturesOnly] = await Promise.all([
    allRows<Row>(() => admin.from("lesson_cohorts").select("cohort_id").eq("lesson_id", lessonId).order("cohort_id")),
    allRows<Row>(() => admin.from("lesson_grants").select("user_id").eq("lesson_id", lessonId).order("user_id")),
    allRows<Row>(() => admin.from("course_enrollments").select("user_id").eq("course_id", courseId).order("user_id")),
    allRows<Row>(() => admin.from("profiles").select("id").eq("scope", "lectures_only").order("id")),
  ]);
  const sharedCohorts = new Set((links.data ?? []).map((r) => String(r.cohort_id)));
  const grantedIds = new Set((grants.data ?? []).map((r) => String(r.user_id)));
  const enrolledIds = new Set((enrolled.data ?? []).map((r) => String(r.user_id)));
  const lecturesOnlyIds = new Set((lecturesOnly.data ?? []).map((r) => String(r.id)));

  const members = sharedCohorts.size
    ? await allRowsIn<Row>([...sharedCohorts], (c) => admin.from("cohort_members").select("user_id").in("cohort_id", c).order("cohort_id").order("user_id"))
    : { data: [] as Row[], error: null };
  const candidates = new Set<string>([...(members.data ?? []).map((r) => String(r.user_id)), ...grantedIds, ...enrolledIds, ...lecturesOnlyIds]);
  if (!candidates.size) return [];

  // Each candidate's own cohorts (the rule asks "are they in any cohort at all").
  const [theirCohorts, profiles, hidden, removed] = await Promise.all([
    allRowsIn<Row>([...candidates], (c) => admin.from("cohort_members").select("user_id, cohort_id, added_at").in("user_id", c).order("user_id").order("cohort_id")),
    allRowsIn<Row>([...candidates], (c) => admin.from("profiles").select("id, name, email, role, scope, status, is_test, roll_number").in("id", c).order("id")),
    opts.seenOnly ? adminSight().then((x) => x.hiddenPeople) : loadHiddenIds().catch(() => new Set<string>()),
    loadRemovedIds().catch(() => new Set<string>()),
  ]);
  const cohortsOf = new Map<string, string[]>();
  const later = new Set<string>(); // "person|batch" of a batch they join on a later day: its tasks are not theirs yet
  for (const r of theirCohorts.data ?? []) {
    const k = String(r.user_id);
    if (startsLater(str(r.added_at), Date.now())) later.add(`${k}|${String(r.cohort_id)}`);
    const list = cohortsOf.get(k);
    if (list) list.push(String(r.cohort_id));
    else cohortsOf.set(k, [String(r.cohort_id)]);
  }
  const names = new Map<string, string>();
  const allCohortIds = [...new Set([...cohortsOf.values()].flat())];
  if (allCohortIds.length) {
    const { data } = await allRowsIn<Row>(allCohortIds, (c) => admin.from("cohorts").select("id, name").in("id", c).order("id"));
    for (const r of data ?? []) names.set(String(r.id), String(r.name ?? ""));
  }

  const out: RosterStudent[] = [];
  for (const p of profiles.data ?? []) {
    const id = String(p.id);
    if (p.role !== "student" || p.status === "blocked" || p.is_test || hidden.has(id) || removed.has(id)) continue;
    const mine = cohortsOf.get(id) ?? [];
    const access: StudentAccess = {
      cohortIds: mine,
      cohortLessonIds: new Set(mine.some((c) => sharedCohorts.has(c) && !later.has(`${id}|${c}`)) ? [lessonId] : []),
      grantedLessonIds: new Set(grantedIds.has(id) ? [lessonId] : []),
    };
    const may = decideContentAccess({
      isAdmin: false,
      published: true,
      lecturesOnly: p.scope === "lectures_only",
      enrolled: enrolledIds.has(id),
      access,
      lessonId,
    });
    if (!may) continue;
    out.push({ id, name: str(p.name), email: str(p.email), rollNumber: str(p.roll_number), cohorts: mine.map((c) => names.get(c) ?? "").filter(Boolean).sort() });
  }
  out.sort((a, b) => (a.name ?? a.email ?? "").localeCompare(b.name ?? b.email ?? "") || a.id.localeCompare(b.id));
  return out;
}

/** One page of the roster for an admin screen (page is 1-based; default 50 a page, at most 200). */
export async function loadTaskRoster(lessonId: string, opts: { page?: number; pageSize?: number } = {}): Promise<TaskRosterPage> {
  const pageSize = Math.min(200, Math.max(1, Math.floor(opts.pageSize ?? 50)));
  const all = await loadTaskRosterAll(lessonId, { seenOnly: true });
  const pages = Math.max(1, Math.ceil(all.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(opts.page ?? 1)));
  return { students: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, page, pageSize };
}
