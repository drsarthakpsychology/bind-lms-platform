import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: h.push }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/auth/roster", () => ({ sendResendEmail: vi.fn(), logEmailSend: vi.fn() }));
vi.mock("@/lib/course/content-access", () => ({ mayOpenCourseContent: vi.fn() }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: async () => new Set<string>(), loadRemovedIds: async () => new Set<string>() }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db, createClient: async () => db }));

import { istDay, notifyTaskAccepted, notifyTaskLive, notifyTaskRedo, notifyTaskRejected, remindNotSent, runTaskReminders, taskWindow } from "./tasks";

const L = "lesson-1";
const C = "course-1";
const A = "assign-1";
const HOUR = 3600_000;
const DUE = new Date("2026-12-20T12:00:00Z");
const at = (ms: number) => new Date(DUE.getTime() + ms);

const stu = (id: string, extra: Record<string, unknown> = {}) => ({ id, name: id, email: `${id}@x.co`, role: "student", scope: "full", status: "active", is_test: false, ...extra });

function world(over: { assignment?: Record<string, unknown>; lesson?: Record<string, unknown> } = {}) {
  return fakeDb({
    lessons: [{ id: L, course_id: C, title: "Memory", status: "unlocked", ...over.lesson }],
    courses: [{ id: C, is_published: true }],
    assignments: [{ id: A, lesson_id: L, is_published: true, due_at: DUE.toISOString(), is_required: true, ...over.assignment }],
    cohorts: [{ id: "co1", name: "Cohort 1" }],
    lesson_cohorts: [{ lesson_id: L, cohort_id: "co1" }],
    cohort_members: ["a", "b", "c"].map((u) => ({ user_id: u, cohort_id: "co1" })),
    lesson_grants: [],
    course_enrollments: [],
    profiles: [stu("a"), stu("b"), stu("c", { status: "blocked" }), stu("t", { is_test: true })],
    submissions: [],
    notifications: [],
  });
}

const notices = () => db.tables.notifications;
const who = () => notices().map((n) => n.user_id as string).sort();

beforeEach(() => {
  db = world();
  h.push.mockClear();
});

describe("time windows (pure)", () => {
  it("soon opens 24 hours before due and lasts 3 hours", () => {
    expect(taskWindow(at(-25 * HOUR), DUE)).toBeNull();
    expect(taskWindow(at(-24 * HOUR), DUE)).toBe("soon");
    expect(taskWindow(at(-21.5 * HOUR), DUE)).toBe("soon");
    expect(taskWindow(at(-21 * HOUR), DUE)).toBeNull();
    expect(taskWindow(at(-1 * HOUR), DUE)).toBeNull();
  });
  it("due opens at the due time and lasts 1 hour, never hours late", () => {
    expect(taskWindow(at(-1), DUE)).toBeNull();
    expect(taskWindow(at(0), DUE)).toBe("due");
    expect(taskWindow(at(0.9 * HOUR), DUE)).toBe("due");
    expect(taskWindow(at(1 * HOUR), DUE)).toBeNull();
  });
  it("never says tomorrow after midnight, when the due day is already today", () => {
    const due = new Date("2026-12-20T23:00:00+05:30");
    expect(taskWindow(new Date("2026-12-19T23:30:00+05:30"), due)).toBe("soon");
    expect(taskWindow(new Date("2026-12-20T00:30:00+05:30"), due)).toBeNull();
  });
  it("no due time, no notice", () => {
    expect(taskWindow(DUE, null)).toBeNull();
    expect(taskWindow(DUE, "not a date")).toBeNull();
  });
  it("the once-a-day key uses the India date", () => {
    expect(istDay(new Date("2026-12-20T18:29:00Z"))).toBe("2026-12-20");
    expect(istDay(new Date("2026-12-20T18:30:00Z"))).toBe("2026-12-21");
  });
});

describe("a task going live", () => {
  it("tells the roster once, with a link to the task tab, and not blocked or test accounts", async () => {
    const first = await notifyTaskLive(A);
    expect(first).toEqual({ sent: 2 });
    expect(who()).toEqual(["a", "b"]);
    expect(notices()[0]).toMatchObject({ title: "New task for Memory", type: "message" });
    expect(String(notices()[0].body_html)).toContain(`/courses/${C}/lessons/${L}?tab=assignment`);
    expect(h.push).toHaveBeenCalledTimes(1);
    const again = await notifyTaskLive(A);
    expect(again).toMatchObject({ sent: 0, skipped: "already sent" });
    expect(notices()).toHaveLength(2);
    expect(h.push).toHaveBeenCalledTimes(1);
  });
  it("says nothing for a draft task or a hidden or locked lecture", async () => {
    db = world({ assignment: { is_published: false } });
    expect((await notifyTaskLive(A)).skipped).toBe("task is not live");
    db = world({ lesson: { status: "hidden" } });
    expect((await notifyTaskLive(A)).skipped).toMatch(/not open/);
    db = world({ lesson: { status: "live" } });
    expect((await notifyTaskLive(A)).skipped).toMatch(/not open/);
    expect(notices()).toHaveLength(0);
  });
});

describe("ended batches", () => {
  const endBatch = () => {
    db.tables.cohorts = [{ id: "co1", name: "Cohort 1", status: "ended", completed_at: "2026-12-01T00:00:00Z" }];
  };
  it("a task going live tells nobody in an ended batch", async () => {
    endBatch();
    expect((await notifyTaskLive(A)).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });
  it("due tomorrow and due now tell nobody in an ended batch", async () => {
    endBatch();
    expect((await runTaskReminders(at(-23 * HOUR))).sent).toBe(0);
    expect((await runTaskReminders(at(10 * 60_000))).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });
  it("someone also in a running batch still hears", async () => {
    endBatch();
    db.tables.cohorts.push({ id: "co2", name: "Cohort 2", status: "active" });
    db.tables.cohort_members.push({ user_id: "a", cohort_id: "co2" });
    await notifyTaskLive(A);
    expect(who()).toEqual(["a"]);
  });
});

describe("a running batch the admin unticked in Batches I see", () => {
  it("still gets the new task, the due reminder and the admin's reminder", async () => {
    db.tables.feature_flags = [{ key: "batch:co1", status: "off" }];
    expect((await notifyTaskLive(A)).sent).toBe(2);
    expect((await runTaskReminders(at(0))).sent).toBe(2);
    expect((await remindNotSent(L, "admin", at(0))).sent).toBe(2);
  });
});

describe("timed reminders", () => {
  it("sends 'due tomorrow' in the soon window to must-do students who sent nothing, once", async () => {
    db.tables.submissions = [{ id: "s1", assignment_id: A, user_id: "b", status: "pending_review" }];
    const r = await runTaskReminders(at(-23 * HOUR));
    expect(r).toMatchObject({ errors: [], soon: 1, due: 0, sent: 1 });
    expect(who()).toEqual(["a"]);
    expect(notices()[0].title).toBe("Your task for Memory is due tomorrow");
    const again = await runTaskReminders(at(-22.5 * HOUR));
    expect(again.sent).toBe(0);
    expect(notices()).toHaveLength(1);
  });
  it("sends 'due now' at the due time, once, and not 'tomorrow' again", async () => {
    await runTaskReminders(at(-23 * HOUR));
    const r = await runTaskReminders(at(10 * 60_000));
    expect(r).toMatchObject({ due: 1, sent: 2 });
    expect(notices().filter((n) => n.title === "Your task for Memory is due now")).toHaveLength(2);
    expect((await runTaskReminders(at(40 * 60_000))).sent).toBe(0);
  });
  it("treats any hand-in, even one waiting for a redo, as sent", async () => {
    db.tables.submissions = [{ id: "s1", assignment_id: A, user_id: "a", status: "redo" }, { id: "s2", assignment_id: A, user_id: "b", status: "approved" }];
    expect((await runTaskReminders(at(0))).sent).toBe(0);
  });
  it("skips tasks that are not must-do, draft, or without a due time", async () => {
    db = world({ assignment: { is_required: false } });
    expect((await runTaskReminders(at(0))).sent).toBe(0);
    db = world({ assignment: { is_published: false } });
    expect((await runTaskReminders(at(0))).sent).toBe(0);
    db = world({ assignment: { due_at: null } });
    expect((await runTaskReminders(at(0))).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });
  it("sends nothing outside the windows and nothing for a locked lecture", async () => {
    expect((await runTaskReminders(at(-10 * HOUR))).sent).toBe(0);
    expect((await runTaskReminders(at(5 * HOUR))).sent).toBe(0);
    db = world({ lesson: { status: "live" } });
    expect((await runTaskReminders(at(0))).sent).toBe(0);
  });
  it("still works before the database step (no is_required column: treated as must-do)", async () => {
    db = fakeDb(world().tables, { missingColumns: { assignments: ["is_required"] } });
    expect((await runTaskReminders(at(0))).sent).toBe(2);
  });
});

describe("do it again, accepted", () => {
  const sub = (over: Record<string, unknown> = {}) => ({ id: "s1", assignment_id: A, user_id: "a", status: "redo", feedback: "Make the post public.", redo_count: 1, ...over });

  it("redo goes to that student with the note, once per redo count", async () => {
    db.tables.submissions = [sub()];
    expect(await notifyTaskRedo("s1")).toEqual({ sent: 1 });
    expect(notices()[0]).toMatchObject({ user_id: "a", title: "Please do your task for Memory again" });
    expect(String(notices()[0].body_html)).toContain("Make the post public.");
    expect((await notifyTaskRedo("s1")).skipped).toBe("already sent");
    // A second redo later is a new notice.
    db.tables.submissions = [sub({ redo_count: 2, feedback: "Still private." })];
    expect((await notifyTaskRedo("s1")).sent).toBe(1);
    expect(notices()).toHaveLength(2);
  });
  it("redo does nothing when the hand-in is not waiting for a redo", async () => {
    db.tables.submissions = [sub({ status: "pending_review" })];
    expect((await notifyTaskRedo("s1")).skipped).toBe("not waiting for a redo");
    expect(notices()).toHaveLength(0);
  });
  it("accepted goes to that student once", async () => {
    db.tables.submissions = [sub({ status: "approved" })];
    expect(await notifyTaskAccepted("s1")).toEqual({ sent: 1 });
    expect(notices()[0].title).toBe("Your task for Memory is accepted");
    expect((await notifyTaskAccepted("s1")).skipped).toBe("already sent");
    db.tables.submissions = [sub({ status: "pending_review" })];
    expect((await notifyTaskAccepted("s1")).skipped).toBe("not accepted");
  });
  it("not accepted goes to that student once, kindly and with the reason", async () => {
    db.tables.submissions = [sub({ status: "rejected", feedback: "It is about another lecture." })];
    expect(await notifyTaskRejected("s1")).toEqual({ sent: 1 });
    expect(notices()[0].title).toBe("About your task for Memory");
    expect(String(notices()[0].body_html)).toContain("It is about another lecture.");
    expect((await notifyTaskRejected("s1")).skipped).toBe("already sent");
    db.tables.submissions = [sub({ status: "pending_review" })];
    expect((await notifyTaskRejected("s1")).skipped).toBe("not turned down");
  });
  it("a blocked student gets nothing", async () => {
    db.tables.submissions = [sub({ user_id: "c", status: "approved" })];
    expect((await notifyTaskAccepted("s1")).sent).toBe(0);
    expect(notices()).toHaveLength(0);
  });
  it("notice text has no dashes", async () => {
    db.tables.submissions = [sub()];
    await notifyTaskLive(A);
    await notifyTaskRedo("s1");
    for (const n of notices()) expect(`${n.title}${n.body}`).not.toMatch(/[–—]/);
  });
});

describe("remind those who have not sent", () => {
  it("goes to roster students with nothing sent, once a day per lecture", async () => {
    db.tables.submissions = [{ id: "s1", assignment_id: A, user_id: "b", status: "pending_review" }];
    const day1 = new Date("2026-12-20T05:00:00Z");
    expect(await remindNotSent(L, "admin-1", day1)).toEqual({ sent: 1 });
    expect(who()).toEqual(["a"]);
    expect(notices()[0]).toMatchObject({ title: "Your task for Memory is waiting", sent_by: "admin-1" });
    expect((await remindNotSent(L, "admin-1", new Date("2026-12-20T09:00:00Z"))).skipped).toBe("already sent");
    expect(notices()).toHaveLength(1);
    // The next day it can go again.
    expect((await remindNotSent(L, "admin-1", new Date("2026-12-21T05:00:00Z"))).sent).toBe(1);
  });
  it("says so when everyone has sent or there is no live task", async () => {
    db.tables.submissions = [{ id: "s1", assignment_id: A, user_id: "a", status: "approved" }, { id: "s2", assignment_id: A, user_id: "b", status: "pending_review" }];
    expect((await remindNotSent(L)).skipped).toBe("nobody to tell");
    db = world({ assignment: { is_published: false } });
    expect((await remindNotSent(L)).skipped).toBe("no live task");
  });
});
