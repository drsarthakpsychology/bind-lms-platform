import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));

const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  preSql: false,
  roster: vi.fn(),
  hidden: new Set<string>(["robot"]),
  hiddenReject: false,
  removed: new Set<string>(),
}));

/** Before the database step the new submission columns are missing (42703). */
function wrap(db: TestDb) {
  return {
    from(t: string) {
      const q = db.from(t) as unknown as Record<string | symbol, unknown>;
      let cols = "";
      const proxy: unknown = new Proxy(q, {
        get(target, prop) {
          if (prop === "select") return (c?: string, o?: unknown) => ((cols = c ?? ""), (target.select as (...a: unknown[]) => unknown)(c, o), proxy);
          if (prop === "then")
            return (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) =>
              h.preSql && /link_url|redo_count|max_marks|is_required/.test(cols)
                ? Promise.resolve({ data: null, error: { code: "42703", message: "column does not exist" } }).then(ok, bad)
                : (target.then as (a: unknown, b: unknown) => unknown)(ok, bad);
          const v = target[prop];
          return typeof v === "function" ? (...a: unknown[]) => ((v as (...x: unknown[]) => unknown).apply(target, a), proxy) : v;
        },
      });
      return proxy;
    },
  };
}

vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => wrap(h.db), createClient: async () => wrap(h.db) }));
vi.mock("@/lib/admin/task-roster", () => ({ loadTaskRosterAll: h.roster }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: async () => (h.hiddenReject ? Promise.reject(new Error("profiles read failed")) : h.hidden), loadRemovedIds: async () => h.removed }));
vi.mock("@/lib/cohorts/access", () => ({ loadStudentAccess: async (id: string) => ({ cohortIds: id === "asha" ? ["c1"] : [], cohortLessonIds: new Set(id === "asha" ? ["L1"] : []), grantedLessonIds: new Set<string>() }) }));

import { filterRows, flagsFor, linkOf, loadCourseTaskStats, loadSubmissionReview, mapLimit, loadLectureReview, loadStudentTasks, pageOf, statsOf, taskCountsByLesson, type LinkFacts, type ReviewRow } from "./submissions-review";

const POST = (handle: string, id: string) => `https://www.linkedin.com/posts/${handle}_what-i-learned-activity-${id}-AbCd`;
const FEED = (id: string) => `https://www.linkedin.com/feed/update/urn:li:activity:${id}`;
const P1 = "7140000000000000001";
const P2 = "7140000000000000002";

const student = (id: string, name: string, cohorts = ["Cohort 2"]) => ({ id, name, email: `${id}@x.org`, rollNumber: null, cohorts });

beforeEach(() => {
  h.preSql = false;
  h.db = makeTestDb({
    lessons: [
      { id: "L1", title: "History taking", course_id: "K1", order_index: 1, status: "unlocked" },
      { id: "L2", title: "Mental status", course_id: "K1", order_index: 2, status: "unlocked" },
    ],
    courses: [{ id: "K1", title: "Foundations", is_published: true }],
    assignments: [
      { id: "A1", lesson_id: "L1", title: "Post", submission_type: "linkedin", due_at: "2026-12-10T12:30:00Z", allow_late: true, is_published: true, max_marks: 10, is_required: true },
      { id: "A2", lesson_id: "L2", title: "Post 2", submission_type: "linkedin", due_at: null, allow_late: true, is_published: true, max_marks: null, is_required: true },
    ],
    submissions: [
      // Before the step the link lives in text_content only.
      { id: "S1", user_id: "asha", assignment_id: "A1", status: "pending_review", text_content: POST("asha-rao", P1), submitted_at: "2026-12-11T10:00:00Z", is_late: true, score: null },
      { id: "S2", user_id: "ravi", assignment_id: "A1", status: "approved", text_content: POST("asha-rao", P1), submitted_at: "2026-12-09T10:00:00Z", is_late: false, score: 8 },
      { id: "S3", user_id: "left", assignment_id: "A1", status: "pending_review", text_content: FEED(P2), submitted_at: "2026-12-09T09:00:00Z", is_late: false },
      { id: "S4", user_id: "robot", assignment_id: "A1", status: "pending_review", text_content: FEED("7140000000000000009"), submitted_at: "2026-12-09T09:00:00Z" },
      { id: "S5", user_id: "asha", assignment_id: "A2", status: "approved", text_content: POST("someone-else", P1), submitted_at: "2026-12-01T09:00:00Z", is_late: false },
    ],
    profiles: [
      { id: "asha", name: "Asha Rao", email: "asha@x.org", scope: "full" },
      { id: "ravi", name: "Ravi", email: "ravi@x.org", scope: "full" },
      { id: "meera", name: "मीरा शर्मा", email: "meera@x.org", scope: "full" },
      { id: "left", name: "Left Cohort", email: "left@x.org", scope: "full" },
    ],
    cohort_members: [{ user_id: "left", cohort_id: "c9" }],
    lesson_cohorts: [
      { lesson_id: "L1", cohort_id: "c1" },
      { lesson_id: "L2", cohort_id: "c2" },
    ],
    cohorts: [{ id: "c9", name: "Old cohort" }],
    course_enrollments: [],
  });
  h.roster.mockReset();
  h.roster.mockImplementation(async (lessonId: string) => (lessonId === "L1" ? [student("asha", "Asha Rao"), student("meera", "मीरा शर्मा", ["Cohort 3"]), student("ravi", "Ravi")] : [student("asha", "Asha Rao")]));
});

describe("links and flags (pure)", () => {
  it("reads the link from text_content before the step, from the columns after", () => {
    expect(linkOf({ text_content: POST("asha-rao", P1) }, "linkedin")).toMatchObject({ key: `li:${P1}`, handle: "asha-rao" });
    expect(linkOf({ text_content: "just words" }, "linkedin")).toBeNull();
    expect(linkOf({ link_url: FEED(P2), link_key: "li:stored", link_handle: null, text_content: "x" }, "linkedin")).toMatchObject({ key: "li:stored", handle: null });
    expect(linkOf({ text_content: POST("a", P1) }, "text")).toBeNull();
  });
  it("names the same link on another lecture, the same post as another student, a different name, and a link with no name", () => {
    const all: LinkFacts[] = [
      { submissionId: "S1", userId: "asha", assignmentId: "A1", key: "li:1", handle: "asha-rao" },
      { submissionId: "S5", userId: "asha", assignmentId: "A2", key: "li:1", handle: "someone-else" },
      { submissionId: "S2", userId: "ravi", assignmentId: "A1", key: "li:1", handle: "asha-rao" },
    ];
    const ctx = { kind: "linkedin" as const, hasLink: true, onRoster: true, lectureOf: (a: string) => (a === "A2" ? "Mental status" : "?"), nameOf: (u: string) => (u === "ravi" ? "Ravi" : u) };
    expect(flagsFor(all[0], all, ctx).map((f) => f.text)).toEqual(["Same link as their task for Mental status", "Same post as Ravi", "Different LinkedIn name from their earlier posts"]);
    const noName: LinkFacts = { submissionId: "S9", userId: "z", assignmentId: "A1", key: "li:9", handle: null };
    expect(flagsFor(noName, [noName], ctx).map((f) => f.kind)).toEqual(["name_not_in_link"]);
    expect(flagsFor(null, [], { ...ctx, onRoster: false }).map((f) => f.text)).toEqual(["Not on this lecture now"]);
  });
});

describe("a link the server could not follow to a post", () => {
  const ctx = { kind: "linkedin" as const, hasLink: true, onRoster: true, lectureOf: () => "?", nameOf: (u: string) => u };
  it("is shown to the reviewer as a link, marked not checked", () => {
    const short = linkOf({ link_url: "https://lnkd.in/dAbC123", link_key: "li:short:dAbC123", link_handle: null, text_content: "https://lnkd.in/dAbC123" }, "linkedin");
    expect(short).toEqual({ url: "https://lnkd.in/dAbC123", key: "li:short:dAbC123", handle: null, checked: false });
    // Before the database step the link lives in text_content only: same answer.
    expect(linkOf({ text_content: "https://lnkd.in/dAbC123" }, "linkedin")).toMatchObject({ url: "https://lnkd.in/dAbC123", checked: false });
    expect(linkOf({ text_content: "https://www.linkedin.com/shorts/abc" }, "linkedin")).toMatchObject({ checked: false });
    expect(linkOf({ text_content: POST("asha-rao", P1) }, "linkedin")).toMatchObject({ checked: true });
  });
  it("gets one small note, in place of 'Name not in link'", () => {
    const me: LinkFacts = { submissionId: "S9", userId: "z", assignmentId: "A1", key: "li:short:dAbC123", handle: null };
    expect(flagsFor(me, [me], { ...ctx, linkChecked: false })).toEqual([{ kind: "link_not_checked", text: "Link not checked. Open it to see the post." }]);
    expect(flagsFor(me, [me], { ...ctx, linkChecked: true }).map((f) => f.kind)).toEqual(["name_not_in_link"]);
    // Callers that do not say (older code paths) keep the old flags.
    expect(flagsFor(me, [me], ctx).map((f) => f.kind)).toEqual(["name_not_in_link"]);
  });
  it("is never noted on a task that takes any link: there a short link is a fine link", () => {
    const me: LinkFacts = { submissionId: "S9", userId: "z", assignmentId: "A1", key: "lnkd.in/dabc123", handle: null };
    expect(flagsFor(me, [me], { ...ctx, kind: "link", linkChecked: false })).toEqual([]);
    expect(linkOf({ link_url: "https://lnkd.in/dAbC123" }, "link")).toMatchObject({ checked: true });
    expect(linkOf({ link_url: "https://lnkd.in/dAbC123" }, "custom")).toMatchObject({ checked: true });
    expect(linkOf({ link_url: POST("asha-rao", P1) }, "custom")).toMatchObject({ key: `li:${P1}`, checked: true });
  });
});

describe("stats, filters, paging (pure)", () => {
  const r = (over: Partial<ReviewRow>): ReviewRow => ({ studentId: "x", name: "x", email: null, rollNumber: null, cohorts: [], onRoster: true, submissionId: "s", state: "sent", sentAt: null, late: false, link: null, text: null, note: null, audioPath: null, files: [], quiz: null, score: null, feedback: null, redoCount: 0, reviewedAt: null, flags: [], ...over });
  it("counts every state, on time vs late, and averages marks only when the task has marks", () => {
    const rows = [r({ state: "accepted", score: 8 }), r({ state: "accepted", score: 5, late: true }), r({ state: "redo" }), r({ state: "rejected", score: 0 }), r({ state: "not_done", submissionId: null }), r({ state: "sent", onRoster: false })];
    expect(statsOf(rows, 10)).toEqual({ roster: 5, sent: 5, toCheck: 1, accepted: 2, redo: 1, rejected: 1, notSent: 1, onTime: 4, late: 1, averageMarks: 4.3, marked: 3 });
    expect(statsOf(rows, null).averageMarks).toBeNull();
  });
  it("filters by name, roll number and cohort; To check is oldest first", () => {
    const rows = [r({ studentId: "a", name: "Zed", sentAt: "2026-12-02", cohorts: ["C2"] }), r({ studentId: "b", name: "Amy", sentAt: "2026-12-01", rollNumber: "V-12", cohorts: ["C3"] })];
    expect(filterRows(rows, { tab: "check" }).map((x) => x.studentId)).toEqual(["b", "a"]);
    expect(filterRows(rows, { tab: "all", q: "v-12" }).map((x) => x.studentId)).toEqual(["b"]);
    expect(filterRows(rows, { tab: "all", cohort: "C2" }).map((x) => x.studentId)).toEqual(["a"]);
  });
  it("pages without a cap", () => {
    const list = Array.from({ length: 205 }, (_, i) => i);
    const p = pageOf(list, 5, 50);
    expect(p).toMatchObject({ total: 205, page: 5, pages: 5, pageSize: 50 });
    expect(p.items).toEqual([200, 201, 202, 203, 204]);
    expect(pageOf(list, 99, 50).page).toBe(5);
  });
});

describe("one lecture's review", () => {
  it("is roster based: Not sent lists roster students with nothing sent; test accounts left out; a student who left still shows", async () => {
    const r = (await loadLectureReview("L1", { tab: "all" }))!;
    expect(r.task).toMatchObject({ id: "A1", kind: "linkedin", kindLabel: "LinkedIn post", maxMarks: 10 });
    expect(r.stats).toMatchObject({ roster: 3, sent: 3, toCheck: 2, accepted: 1, notSent: 1, late: 1, onTime: 2, averageMarks: 8 });
    expect(r.counts).toMatchObject({ check: 2, accepted: 1, notsent: 1, all: 4 });
    expect(r.page.items.map((x) => x.studentId).sort()).toEqual(["asha", "left", "meera", "ravi"]);
    expect(r.page.items.some((x) => x.studentId === "robot")).toBe(false);
    const notSent = (await loadLectureReview("L1", { tab: "notsent" }))!;
    expect(notSent.page.items.map((x) => x.name)).toEqual(["मीरा शर्मा"]);
  });
  it("shows the link, its handle and the flags on each row", async () => {
    const r = (await loadLectureReview("L1", { tab: "all" }))!;
    const asha = r.page.items.find((x) => x.studentId === "asha")!;
    expect(asha.link).toEqual({ url: POST("asha-rao", P1), handle: "asha-rao" });
    expect(asha.text).toBeNull();
    expect(asha.flags.map((f) => f.kind)).toEqual(["same_link_other_lecture", "same_post_other_student", "handle_differs"]);
    expect(asha.flags[1].text).toBe("Same post as Ravi");
    const left = r.page.items.find((x) => x.studentId === "left")!;
    expect(left.flags.map((f) => f.kind)).toEqual(["off_roster", "name_not_in_link"]);
    expect(left.cohorts).toEqual(["Old cohort"]);
  });
  it("a short link LinkedIn would not open for the server shows on the row with the note 'Link not checked'", async () => {
    Object.assign(h.db.tables.submissions.find((x) => x.id === "S3")!, { text_content: "https://lnkd.in/dAbC123" });
    const r = (await loadLectureReview("L1", { tab: "all" }))!;
    const left = r.page.items.find((x) => x.studentId === "left")!;
    expect(left.link).toEqual({ url: "https://lnkd.in/dAbC123", handle: null });
    expect(left.flags.map((f) => f.kind)).toEqual(["off_roster", "link_not_checked"]);
    expect(left.flags[1].text).toBe("Link not checked. Open it to see the post.");
  });
  it("filters and pages", async () => {
    const byCohort = (await loadLectureReview("L1", { tab: "all", cohort: "Cohort 3" }))!;
    expect(byCohort.page.items.map((x) => x.studentId)).toEqual(["meera"]);
    expect(byCohort.cohorts).toEqual(["Cohort 2", "Cohort 3", "Old cohort"]);
    const p2 = (await loadLectureReview("L1", { tab: "all", page: 2, pageSize: 3 }))!;
    expect(p2.page).toMatchObject({ total: 4, page: 2, pages: 2 });
    expect(p2.page.items).toHaveLength(1);
  });
  it("before the database step: still works, says it is not ready", async () => {
    h.preSql = true;
    const r = (await loadLectureReview("L1", { tab: "all" }))!;
    expect(r.ready).toBe(false);
    expect(r.task?.maxMarks).toBeNull();
    expect(r.stats.sent).toBe(3);
  });
  it("a lecture with no task, and no lecture", async () => {
    h.db.tables.assignments = [];
    expect((await loadLectureReview("L1"))!.task).toBeNull();
    expect(await loadLectureReview("nope")).toBeNull();
  });
});

describe("course strip, course page counts, student page", () => {
  it("adds the lectures up; roster counts each student once", async () => {
    const c = (await loadCourseTaskStats("K1"))!;
    expect(c.lectures.map((l) => l.lessonId)).toEqual(["L1", "L2"]);
    expect(c.totals).toMatchObject({ roster: 3, sent: 4, accepted: 2, toCheck: 2, notSent: 1 });
  });
  it("Task: n sent, n to check, per lecture (test accounts left out)", async () => {
    expect(await taskCountsByLesson("K1")).toEqual({ L1: { sent: 3, toCheck: 2 }, L2: { sent: 1, toCheck: 0 } });
  });
  it("a student's tasks on lectures they can watch, and must-do sent", async () => {
    const t = await loadStudentTasks("asha");
    expect(t.tasks.map((x) => [x.lessonId, x.state, x.late])).toEqual([["L1", "sent", true]]);
    expect(t.mustDo).toEqual({ sent: 1, total: 1 });
    expect(t.tasks[0].link).toBe(POST("asha-rao", P1));
  });
});

describe("follow-ups: one task per lecture, removed accounts, quick course view", () => {
  it("a lecture with two tasks shows once on the student page and counts once as must-do", async () => {
    h.db.tables.assignments.push({ id: "A9", lesson_id: "L1", title: "Second", submission_type: "text", due_at: null, allow_late: true, is_published: true, is_required: true });
    const t = await loadStudentTasks("asha");
    expect(t.tasks.map((x) => x.lessonId)).toEqual(["L1"]);
    expect(t.tasks[0].kindLabel).toBe("LinkedIn post");
    expect(t.mustDo).toEqual({ sent: 1, total: 1 });
  });
  it("a flag never names a removed or hidden account", async () => {
    h.removed.add("gone");
    h.db.tables.profiles.push({ id: "gone", name: "Gone Person", email: "gone@x.org" });
    h.db.tables.submissions.push({ id: "S8", user_id: "gone", assignment_id: "A2", status: "pending_review", text_content: POST("asha-rao", P1) });
    h.db.tables.submissions.push({ id: "S9", user_id: "robot", assignment_id: "A2", status: "pending_review", text_content: POST("asha-rao", P1) });
    const r = (await loadLectureReview("L1", { tab: "all" }))!;
    const texts = r.page.items.flatMap((x) => x.flags.map((f) => f.text));
    expect(texts.some((t) => /Gone Person|gone|robot/i.test(t))).toBe(false);
    expect(texts).toContain("Same post as Ravi");
    h.removed.delete("gone");
  });
  it("lectures with the same cohorts share one roster read; lecture order is kept", async () => {
    h.db.tables.lessons.push({ id: "L3", title: "Case formulation", course_id: "K1", order_index: 3, status: "unlocked" });
    h.db.tables.assignments.push({ id: "A3", lesson_id: "L3", title: "Post 3", submission_type: "linkedin", due_at: null, allow_late: true, is_published: true });
    h.db.tables.lesson_cohorts.push({ lesson_id: "L3", cohort_id: "c1" });
    const c = (await loadCourseTaskStats("K1"))!;
    expect(c.lectures.map((l) => l.lessonId)).toEqual(["L1", "L2", "L3"]);
    expect(h.roster).toHaveBeenCalledTimes(2);
    expect(c.lectures[2].stats.roster).toBe(3);
    expect(c.lectures[2].stats.notSent).toBe(3);
  });
  it("mapLimit keeps order and never runs more than the limit at once", async () => {
    let running = 0;
    let most = 0;
    const out = await mapLimit([5, 1, 4, 2, 3, 0], 2, async (n) => {
      running++;
      most = Math.max(most, running);
      await new Promise((r) => setTimeout(r, n));
      running--;
      return n * 10;
    });
    expect(out).toEqual([50, 10, 40, 20, 30, 0]);
    expect(most).toBe(2);
  });
});

describe("loadSubmissionReview survives a hidden-ids failure", () => {
  it("answers the review even when loadHiddenIds throws", async () => {
    h.hiddenReject = true;
    try {
      const r = await loadSubmissionReview({});
      // A failed hidden read stops filtering test accounts but never drops the list.
      expect(r.enriched.map((x) => x.id).sort()).toEqual(["S1", "S2", "S3", "S4", "S5"].sort());
      expect(r.pendingCount).toBe(3);
    } finally {
      h.hiddenReject = false;
    }
  });
});
