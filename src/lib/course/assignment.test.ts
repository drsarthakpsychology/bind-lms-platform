import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import type { StudentAccess } from "@/lib/cohorts/rules";

vi.mock("server-only", () => ({}));

const L = "11111111-1111-4111-8111-111111111111";
const C = "22222222-2222-4222-8222-222222222222";
const A = "33333333-3333-4333-8333-333333333333";

const h = vi.hoisted(() => ({
  user: null as unknown as TestDb,
  admin: null as unknown as TestDb,
  access: { cohortIds: [], cohortLessonIds: new Set<string>(), grantedLessonIds: new Set<string>() } as StudentAccess,
  missingCols: false,
}));

/** A query that answers "column does not exist" whatever is chained on it (a database before the SQL step). */
function columnMissing() {
  const res = { data: null, error: { code: "42703", message: "column assignments.is_required does not exist" } };
  const q: Record<string, unknown> = {};
  for (const m of ["eq", "in", "neq", "order", "limit", "maybeSingle", "single", "select"]) q[m] = () => q;
  q.then = (ok: (v: unknown) => unknown) => Promise.resolve(res).then(ok);
  return q;
}

function client(db: () => TestDb) {
  return {
    from: (t: string) => {
      const q = db().from(t) as unknown as { select: (c?: string, o?: unknown) => unknown };
      const sel = q.select.bind(q);
      q.select = (cols?: string, o?: unknown) => (h.missingCols && /is_required|link_url/.test(cols ?? "") ? columnMissing() : sel(cols, o));
      return q;
    },
  };
}

vi.mock("@/lib/supabase/server", () => ({ createClient: async () => client(() => h.user), createAdminClient: () => client(() => h.admin) }));
vi.mock("@/lib/cohorts/access", () => ({ loadStudentAccess: async () => h.access }));

import { loadAssignment, submissionView, taskSummariesAfterGate, taskView, DEFAULT_TASK_SETTINGS } from "./assignment";

const student = { id: "s1", role: "student", scope: "full" } as never;
const row = (over: Record<string, unknown> = {}) => ({
  id: A,
  lesson_id: L,
  title: "Your task",
  instructions: "Post it",
  submission_type: "linkedin",
  due_at: null,
  allow_late: true,
  is_published: true,
  max_files: 3,
  max_file_mb: 25,
  accepted_formats: ["pdf"],
  lessons: { course_id: C, status: "unlocked", courses: { is_published: true } },
  ...over,
});

beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test");
  h.missingCols = false;
  // The student's own client: the live table rule hides the task from a cohort student with no enrolment row.
  h.user = makeTestDb({ assignments: [], submissions: [], course_enrollments: [] });
  h.admin = makeTestDb({ assignments: [row()], submissions: [], lessons: [{ id: L, course_id: C }], assignment_quizzes: [] });
  h.access = { cohortIds: ["co1"], cohortLessonIds: new Set([L]), grantedLessonIds: new Set() };
});

describe("P0: a cohort student with no enrolment row sees the task", () => {
  it("loadAssignment answers the task", async () => {
    const a = await loadAssignment(student, A);
    expect(a).toMatchObject({ id: A, lessonId: L, courseId: C, kind: "linkedin", submissionType: "text", canSend: true, required: true, submission: null });
  });
  it("but not a task of a lecture shared with another cohort only", async () => {
    h.access = { cohortIds: ["co1"], cohortLessonIds: new Set(["other"]), grantedLessonIds: new Set() };
    expect(await loadAssignment(student, A)).toBeNull();
  });
  it("a student in no cohort still needs the enrolment row", async () => {
    h.access = { cohortIds: [], cohortLessonIds: new Set(), grantedLessonIds: new Set() };
    expect(await loadAssignment(student, A)).toBeNull();
    h.user.tables.course_enrollments.push({ user_id: "s1", course_id: C });
    expect(await loadAssignment(student, A)).not.toBeNull();
  });
  it("drafts and hidden lectures stay hidden from students", async () => {
    h.admin.tables.assignments = [row({ is_published: false })];
    expect(await loadAssignment(student, A)).toBeNull();
    h.admin.tables.assignments = [row({ lessons: { course_id: C, status: "hidden", courses: { is_published: true } } })];
    expect(await loadAssignment(student, A)).toBeNull();
    // A locked (live, not yet unlocked) lecture keeps its task locked too.
    h.admin.tables.assignments = [row({ lessons: { course_id: C, status: "live", courses: { is_published: true } } })];
    expect(await loadAssignment(student, A)).toBeNull();
  });
  it("taskSummariesAfterGate lists the task with the student's state", async () => {
    h.admin.tables.submissions.push({ assignment_id: A, user_id: "s1", status: "redo", score: null, is_late: true, submitted_at: "2026-12-12T00:00:00Z" });
    const m = await taskSummariesAfterGate("s1", [L]);
    expect(m.get(L)).toMatchObject({ id: A, kind: "linkedin", state: "redo", isLate: true, required: true });
  });
});

describe("before the SQL step (new columns missing)", () => {
  it("defaults apply and the hand-in still reads", async () => {
    h.missingCols = true;
    h.admin.tables.submissions.push({ id: "sub1", assignment_id: A, user_id: "s1", status: "pending_review", text_content: "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273727" });
    const a = await loadAssignment(student, A);
    expect(a).toMatchObject({ resubmit: "until_accepted", required: true, maxMarks: null, submission: { id: "sub1", state: "sent", linkUrl: null, editable: true } });
  });
});

describe("taskView: each status, new and old shapes", () => {
  const NOW = Date.parse("2026-12-13T10:00:00Z");
  const view = (status: string | null, over: Record<string, unknown> = {}) =>
    taskView(row(over) as never, C, { ...DEFAULT_TASK_SETTINGS }, null, status ? ({ id: "x", status, feedback: "note" } as never) : null, NOW);
  it.each([
    [null, null, null, true],
    ["pending_review", "sent", "pending_review", true],
    ["redo", "redo", "returned", true],
    ["approved", "accepted", "approved", false],
    ["returned", "returned", "returned", false],
    ["rejected", "rejected", "returned", false],
  ])("%s", (status, state, legacy, editable) => {
    const v = view(status);
    expect(v.canSend).toBe(editable);
    if (!status) return expect(v.submission).toBeNull();
    expect(v.submission).toMatchObject({ state, status: legacy, editable, feedback: "note" });
  });
  it("closed when past due with no late work, but a redo stays open", () => {
    expect(view(null, { due_at: "2026-12-12T00:00:00Z", allow_late: false })).toMatchObject({ closed: true, canSend: false });
    expect(view("redo", { due_at: "2026-12-12T00:00:00Z", allow_late: false })).toMatchObject({ closed: false, canSend: true });
  });
  it("a quiz carries no answer key before the last attempt", () => {
    const key = [{ id: "q1", q: "Q?", options: ["a", "b"], answer: 1, why: "because" }];
    const open = taskView(row({ submission_type: "quiz" }) as never, C, { ...DEFAULT_TASK_SETTINGS, resubmit: "once" }, key, { id: "x", status: "approved", quiz_answers: { picks: [0], right: 0, total: 1 }, resend_count: 0 } as never, NOW);
    expect(JSON.stringify(open)).not.toMatch(/because|"answer"/);
    expect(open).toMatchObject({ submissionType: "quiz", quiz: [{ id: "q1", q: "Q?", options: ["a", "b"] }], canSend: true, submission: { quiz: { right: 0, total: 1, review: null } } });
    const done = taskView(row({ submission_type: "quiz" }) as never, C, { ...DEFAULT_TASK_SETTINGS }, key, { id: "x", status: "approved", quiz_answers: { picks: [0], right: 0, total: 1 } } as never, NOW);
    expect(done.submission?.quiz?.review).toEqual([{ id: "q1", picked: 0, answer: 1, correct: false, why: "because" }]);
  });
  it("submissionView without task rules keeps the old editable rule", () => {
    expect(submissionView({ id: "x", status: "pending_review" }).editable).toBe(true);
    expect(submissionView({ id: "x", status: "approved" }).editable).toBe(false);
  });
});
