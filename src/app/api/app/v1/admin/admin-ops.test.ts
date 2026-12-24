import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, DEVICE, STUDENT_TOKEN, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const COHORT = "44444444-4444-4444-8444-444444444444";
const TEST_COHORT = "45444444-4444-4444-8444-444444444444";
const COURSE = "55555555-5555-4555-8555-555555555555";
const LESSON = "66666666-6666-4666-8666-666666666666";
const LESSON2 = "67666666-6666-4666-8666-666666666666";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
const notified = vi.hoisted(() => [] as string[]);
vi.mock("@/lib/notify/tasks", () => ({ notifyTaskLive: async (id: string) => { notified.push(id); return { sent: 1 }; } }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { POST as createCohort } from "./cohorts/create/route";
import { PATCH as editCohort } from "./cohorts/[id]/settings/route";
import { GET as myDevices } from "./devices/mine/route";
import { POST as signOutOne } from "./devices/mine/sign-out/route";
import { POST as signOutOthers } from "./devices/mine/sign-out-others/route";
import { GET as lessons } from "./lessons/route";
import { PATCH as editLesson } from "./lessons/[id]/route";
import { GET as dbSteps } from "./database-steps/route";

const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
const id = (x: string) => params({ id: x });
const cohort = (x = COHORT) => G.db.tables.cohorts.find((c) => c.id === x)!;
const lesson = (x = LESSON) => G.db.tables.lessons.find((l) => l.id === x)!;

beforeEach(() => {
  resetGuard({
    admin_audit_log: [],
    cohorts: [
      { id: COHORT, name: "Cohort Two", status: "active", starts_on: "2026-11-02", ends_on: null, course_id: COURSE },
      { id: TEST_COHORT, name: "Test mode cohort", is_test: true, status: "active", starts_on: null, ends_on: null, course_id: null },
    ],
    courses: [{ id: COURSE, title: "Clinical Psychology in Practice", is_published: true }],
    lessons: [
      { id: LESSON, course_id: COURSE, title: "Lecture 1", week: 1, order_index: 1, status: "unlocked", video_storage_path: "x", requires_assignment: true },
      { id: LESSON2, course_id: COURSE, title: "Lecture 2", week: 1, order_index: 2, status: "live", video_storage_path: null },
    ],
    assignments: [
      { id: "a1", lesson_id: LESSON, title: "Lecture 1" },
      { id: "a2", lesson_id: LESSON2, title: "Old task one" },
      { id: "a3", lesson_id: LESSON2, title: "Old task two" },
    ],
  });
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", name: "Vik", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: DEVICE, name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
});

describe("POST /admin/cohorts/create", () => {
  it("a Super Admin makes a cohort; it is audited and rate limited", async () => {
    const r = await read(await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "  Cohort Three ", startsOn: "2027-01-11", courseId: COURSE } }), noParams));
    expect(r.status).toBe(200);
    const made = G.db.tables.cohorts.find((c) => c.id === r.data.id)!;
    expect(made).toMatchObject({ name: "Cohort Three", starts_on: "2027-01-11", status: "upcoming", course_id: COURSE });
    expect(G.db.tables.admin_audit_log.some((a) => a.action === "cohort.create")).toBe(true);
    expect(G.limits).toContain(`app:cohort:${ADMIN_ID}`);
  });
  it("refuses a view admin, a student, a test-mode name, a bad date and an unknown course", async () => {
    const n = G.db.tables.cohorts.length;
    expect((await createCohort(appReq("/admin/cohorts/create", { ...asView, body: { name: "X" } }), noParams)).status).toBe(403);
    expect((await createCohort(appReq("/admin/cohorts/create", { token: STUDENT_TOKEN, body: { name: "X" } }), noParams)).status).toBe(403);
    const t = await read(await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "Test mode something" } }), noParams));
    expect(t.status).toBe(400);
    expect(t.error?.message).toMatch(/test mode/);
    expect((await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "X", startsOn: "11/01/2027" } }), noParams)).status).toBe(400);
    expect((await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "" } }), noParams)).status).toBe(400);
    expect((await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "X", courseId: "77777777-7777-4777-8777-777777777777" } }), noParams)).status).toBe(400);
    expect(G.db.tables.cohorts.length).toBe(n);
  });
  it("answers 429 when rate limited", async () => {
    G.limited.add(`app:cohort:${ADMIN_ID}`);
    expect((await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "Y" } }), noParams)).status).toBe(429);
  });
});

describe("PATCH /admin/cohorts/:id/settings", () => {
  it("renames and changes state and dates", async () => {
    const r = await read(await editCohort(appReq(`/admin/cohorts/${COHORT}/settings`, { ...asAdmin, method: "PATCH", body: { name: "Cohort 2", status: "active", endsOn: "2027-04-30" } }), id(COHORT)));
    expect(r.status).toBe(200);
    expect(cohort()).toMatchObject({ name: "Cohort 2", status: "active", ends_on: "2027-04-30", starts_on: "2026-11-02" });
  });
  it("never ends or reopens a batch as a quiet part of Save", async () => {
    Object.assign(cohort(), { status: "upcoming", completed_at: null });
    const set = async (status: string) => read(await editCohort(appReq(`/admin/cohorts/${COHORT}/settings`, { ...asAdmin, method: "PATCH", body: { status } }), id(COHORT)));
    const end = await set("ended");
    expect(end.status).toBe(400);
    expect(end.error?.message).toMatch(/End this batch/);
    expect(cohort()).toMatchObject({ status: "upcoming", completed_at: null });
    Object.assign(cohort(), { status: "ended", completed_at: "2026-12-01T00:00:00Z" });
    const back = await set("active");
    expect(back.status).toBe(400);
    expect(back.error?.message).toMatch(/Reopen this batch/);
    expect(cohort()).toMatchObject({ status: "ended", completed_at: "2026-12-01T00:00:00Z" });
  });
  it("refuses an end before the start, an empty body, the test cohort and a view admin", async () => {
    const bad = await read(await editCohort(appReq(`/admin/cohorts/${COHORT}/settings`, { ...asAdmin, method: "PATCH", body: { endsOn: "2026-01-01" } }), id(COHORT)));
    expect(bad.status).toBe(400);
    expect(bad.error?.message).toMatch(/before the start/);
    expect((await editCohort(appReq(`/admin/cohorts/${COHORT}/settings`, { ...asAdmin, method: "PATCH", body: {} }), id(COHORT))).status).toBe(400);
    expect((await editCohort(appReq(`/admin/cohorts/${TEST_COHORT}/settings`, { ...asAdmin, method: "PATCH", body: { name: "Real" } }), id(TEST_COHORT))).status).toBe(404);
    expect((await editCohort(appReq(`/admin/cohorts/${COHORT}/settings`, { ...asView, method: "PATCH", body: { name: "Z" } }), id(COHORT))).status).toBe(403);
    expect((await editCohort(appReq(`/admin/cohorts/nope/settings`, { ...asAdmin, method: "PATCH", body: { name: "Z" } }), id("nope"))).status).toBe(404);
    expect(cohort().name).toBe("Cohort Two");
  });
});

describe("lessons", () => {
  it("lists courses with lessons in order for any admin; canWrite only for the Super Admin", async () => {
    const a = await read(await lessons(appReq("/admin/lessons", asAdmin), noParams));
    expect(a.status).toBe(200);
    expect(a.data).toMatchObject({ statusReady: true, canWrite: true });
    expect(a.data.courses[0].lessons.map((l: { id: string; status: string; hasVideo: boolean }) => [l.id, l.status, l.hasVideo])).toEqual([
      [LESSON, "unlocked", true],
      [LESSON2, "live", false],
    ]);
    const v = await read(await lessons(appReq("/admin/lessons", asView), noParams));
    expect(v.data.canWrite).toBe(false);
    expect((await lessons(appReq("/admin/lessons", { token: STUDENT_TOKEN }), noParams)).status).toBe(403);
  });
  it("changes the status and the title (the task keeps the title); view admins are refused", async () => {
    const r = await read(await editLesson(appReq(`/admin/lessons/${LESSON2}`, { ...asAdmin, method: "PATCH", body: { status: "unlocked" } }), id(LESSON2)));
    expect(r.data).toEqual({ id: LESSON2, status: "unlocked" });
    expect(lesson(LESSON2).status).toBe("unlocked");
    // Only the lesson's own columns are written.
    expect(G.db.log.filter((l) => l.table === "lessons" && l.op === "update").at(-1)!.payload).toEqual({ status: "unlocked" });
    await editLesson(appReq(`/admin/lessons/${LESSON}`, { ...asAdmin, method: "PATCH", body: { title: " Intro " } }), id(LESSON));
    expect(lesson().title).toBe("Intro");
    expect(G.db.tables.assignments[0]!.title).toBe("Intro");
    expect((await editLesson(appReq(`/admin/lessons/${LESSON}`, { ...asView, method: "PATCH", body: { status: "hidden" } }), id(LESSON))).status).toBe(403);
    expect(lesson().status).toBe("unlocked");
  });
  it("renames only the lesson's one task, and only while the lesson requires a task (the website's rule)", async () => {
    G.db.tables.lessons.find((l) => l.id === LESSON2)!.requires_assignment = true;
    await editLesson(appReq(`/admin/lessons/${LESSON2}`, { ...asAdmin, method: "PATCH", body: { title: "Lecture 2b" } }), id(LESSON2));
    expect(lesson(LESSON2).title).toBe("Lecture 2b");
    // Two task rows: neither is renamed.
    expect(G.db.tables.assignments.filter((a) => a.lesson_id === LESSON2).map((a) => a.title)).toEqual(["Old task one", "Old task two"]);
    G.db.tables.lessons.find((l) => l.id === LESSON)!.requires_assignment = false;
    await editLesson(appReq(`/admin/lessons/${LESSON}`, { ...asAdmin, method: "PATCH", body: { title: "No task now" } }), id(LESSON));
    expect(G.db.tables.assignments.find((a) => a.id === "a1")!.title).toBe("Lecture 1");
  });
  it("unlocking from the app starts a waiting task's due clock and tells students, like the website", async () => {
    const L3 = "68777777-7777-4777-8777-777777777777";
    G.db.tables.lessons.push({ id: L3, course_id: COURSE, title: "Lecture 3", week: 1, order_index: 3, status: "live", video_storage_path: "y" });
    G.db.tables.assignments.push({ id: "a9", lesson_id: L3, title: "Lecture 3", is_published: true, due_at: null, submission_type: "linkedin" });
    G.db.tables.admin_settings = [{ key: "task_due_hours:a9", value: { hours: 72 } }];
    notified.length = 0;
    const before = Date.now();
    const r = await read(await editLesson(appReq(`/admin/lessons/${L3}`, { ...asAdmin, method: "PATCH", body: { status: "unlocked" } }), id(L3)));
    expect(r.data).toEqual({ id: L3, status: "unlocked" });
    const due = Date.parse(String(G.db.tables.assignments.find((a) => a.id === "a9")!.due_at));
    expect(due - before).toBeGreaterThanOrEqual(72 * 3600_000 - 1000);
    expect(due - before).toBeLessThan(72 * 3600_000 + 60_000);
    expect(G.db.tables.admin_settings.find((x) => x.key === "task_due_hours:a9")).toBeUndefined();
    expect(notified).toEqual(["a9"]);
  });
  it("a lecture with two old task rows is unlocked and left alone; a hidden task gets no notice", async () => {
    notified.length = 0;
    const r = await read(await editLesson(appReq(`/admin/lessons/${LESSON2}`, { ...asAdmin, method: "PATCH", body: { status: "unlocked" } }), id(LESSON2)));
    expect(r.data).toEqual({ id: LESSON2, status: "unlocked" });
    expect(notified).toEqual([]);
  });
  it("if the due time can't be written, the unlock stands and the admin is told plainly", async () => {
    notified.length = 0;
    G.db.tables.lessons.find((l) => l.id === LESSON2)!.status = "live";
    G.db.tables.assignments = G.db.tables.assignments.filter((a) => a.id !== "a3");
    Object.assign(G.db.tables.assignments.find((a) => a.id === "a2")!, { is_published: true, due_at: null });
    G.db.tables.admin_settings = [{ key: "task_due_hours:a2", value: { hours: 24 } }];
    const realFrom = G.db.from;
    G.db.from = (t: string) => {
      const q = realFrom(t);
      if (t === "assignments") {
        const update = q.update.bind(q);
        (q as unknown as { update: unknown }).update = (p: Record<string, unknown>) => ("due_at" in p ? { eq: () => Promise.resolve({ data: null, error: { code: "57014", message: "timeout" } }) } : update(p));
      }
      return q;
    };
    try {
      const r = await read(await editLesson(appReq(`/admin/lessons/${LESSON2}`, { ...asAdmin, method: "PATCH", body: { status: "unlocked" } }), id(LESSON2)));
      expect(r.status).toBe(200);
      expect(r.data.notice).toBe("The lecture is unlocked, but its task's due time was not set. Open Edit on the lecture and save the task.");
      expect(lesson(LESSON2).status).toBe("unlocked");
      // The notice waits until the due time is set.
      expect(notified).toEqual([]);
    } finally {
      G.db.from = realFrom;
    }
  });
  it("refuses an unknown status, an empty body and a missing lesson", async () => {
    expect((await editLesson(appReq(`/admin/lessons/${LESSON}`, { ...asAdmin, method: "PATCH", body: { status: "open" } }), id(LESSON))).status).toBe(400);
    expect((await editLesson(appReq(`/admin/lessons/${LESSON}`, { ...asAdmin, method: "PATCH", body: {} }), id(LESSON))).status).toBe(400);
    expect((await editLesson(appReq(`/admin/lessons/${LESSON}`, { ...asAdmin, method: "PATCH", body: { title: "   " } }), id(LESSON))).status).toBe(400);
    const gone = "68666666-6666-4666-8666-666666666666";
    expect((await editLesson(appReq(`/admin/lessons/${gone}`, { ...asAdmin, method: "PATCH", body: { status: "hidden" } }), id(gone))).status).toBe(404);
  });
});

describe("devices (own account)", () => {
  const BROWSER = { h: "a".repeat(64), label: "Chrome on Mac", at: "2026-12-01T00:00:00.000Z", seen: null };
  beforeEach(() => {
    G.db.tables.app_devices.push({ id: "d3", user_id: ADMIN_ID, device_id: "phone-cccccccccccccccc", name: "Old phone", platform: "ios", push_token: "tok", active: true, activated_at: "2026-10-01T00:00:00.000Z", last_seen_at: null });
    G.db.tables.admin_settings = [{ key: `web_sessions:${ADMIN_ID}`, value: { v: 1, sessions: [BROWSER] }, updated_at: "2026-12-01T00:00:00.000Z" }];
  });
  it("lists this phone first, other phones and browsers", async () => {
    const r = await read(await myDevices(appReq("/admin/devices/mine", asAdmin), noParams));
    expect(r.status).toBe(200);
    expect(r.data.lines[0]).toMatchObject({ kind: "phone", id: "d2", current: true, detail: "This phone" });
    expect(r.data.lines.map((l: { id: string }) => l.id)).toEqual(expect.arrayContaining(["d2", "d3"]));
    expect(r.data.lines.some((l: { kind: string }) => l.kind === "browser")).toBe(true);
    expect((await myDevices(appReq("/admin/devices/mine", { token: STUDENT_TOKEN }), noParams)).status).toBe(403);
  });
  it("signs out one other phone, never this one", async () => {
    expect((await read(await signOutOne(appReq("/admin/devices/mine/sign-out", { ...asAdmin, body: { kind: "phone", id: "d3" } }), noParams))).data).toEqual({ signedOut: true });
    expect(G.db.tables.app_devices.find((d) => d.id === "d3")!.active).toBe(false);
    const me = await read(await signOutOne(appReq("/admin/devices/mine/sign-out", { ...asAdmin, body: { kind: "phone", id: "d2" } }), noParams));
    expect(me.status).toBe(400);
    expect(G.db.tables.app_devices.find((d) => d.id === "d2")!.active).toBe(true);
  });
  it("signs out every browser and every other phone, keeps this phone", async () => {
    const r = await read(await signOutOthers(appReq("/admin/devices/mine/sign-out-others", { ...asAdmin, body: {} }), noParams));
    expect(r.data).toEqual({ signedOut: true });
    expect(G.db.tables.app_devices.find((d) => d.id === "d3")!.active).toBe(false);
    expect(G.db.tables.app_devices.find((d) => d.id === "d2")!.active).toBe(true);
    expect((G.db.tables.admin_settings[0]!.value as { sessions: unknown[] }).sessions).toEqual([]);
    expect(G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.active_session_token).toBeNull();
    expect(G.limits).toContain(`app:devices:${ADMIN_ID}`);
  });
  /** The phone list read fails (not a missing table): nothing may change. */
  function failPhoneReads() {
    const orig = G.db.from.bind(G.db);
    const failing = () => {
      const q = { select: () => q, eq: () => q, limit: () => q, order: () => q, update: () => q, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "57014", message: "timeout" } }).then(ok) };
      return q;
    };
    G.db.from = ((t: string) => (t === "app_devices" ? failing() : orig(t))) as typeof G.db.from;
  }
  // What a sign-out changes: which phones are active, the saved browser list, the one-browser sign-in. (The sign-in check itself may note "last seen".)
  const snapshot = () => JSON.stringify([G.db.tables.app_devices.map((d) => [d.id, d.active, d.push_token]), G.db.tables.admin_settings.map((r) => r.value), G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.active_session_token]);

  it("sign out others: if this phone cannot be found because the read failed, nothing changes", async () => {
    const before = snapshot();
    failPhoneReads();
    const r = await read(await signOutOthers(appReq("/admin/devices/mine/sign-out-others", { ...asAdmin, body: {} }), noParams));
    expect(r.status).toBe(500);
    expect(r.error?.message).toBe("Could not sign out other devices. Try again.");
    expect(snapshot()).toBe(before);
  });
  it("sign out others: if this phone is not on the list while others are, nothing changes", async () => {
    // The sign-in check still knows this phone; only the list the route reads lacks it.
    const before = snapshot();
    const orig = G.db.from.bind(G.db);
    G.db.from = ((t: string) => {
      const q = orig(t) as unknown as { select: (c?: string, o?: unknown) => unknown };
      if (t !== "app_devices") return q;
      const sel = q.select.bind(q);
      q.select = (c?: string, o?: unknown) => {
        const r = sel(c, o) as { then: (ok: (v: { data: { id: string }[] | null }) => unknown, bad?: unknown) => unknown };
        if (c === "id, device_id") {
          const th = r.then.bind(r);
          r.then = (ok, bad) => th((v) => ok({ ...v, data: (v.data ?? []).filter((x) => x.id !== "d2") }), bad);
        }
        return r;
      };
      return q;
    }) as typeof G.db.from;
    const r = await read(await signOutOthers(appReq("/admin/devices/mine/sign-out-others", { ...asAdmin, body: {} }), noParams));
    expect(r.status).toBe(500);
    expect(r.error?.message).toBe("Could not sign out other devices. Try again.");
    expect(snapshot()).toBe(before);
    expect(G.db.tables.app_devices.find((d) => d.id === "d3")!.active).toBe(true);
  });
  it("sign out one: a failed read never skips the this-is-your-phone check", async () => {
    const before = snapshot();
    failPhoneReads();
    for (const target of ["d2", "d3"]) {
      const r = await read(await signOutOne(appReq("/admin/devices/mine/sign-out", { ...asAdmin, body: { kind: "phone", id: target } }), noParams));
      expect(r.status).toBe(500);
    }
    expect(snapshot()).toBe(before);
  });
  it("works in test mode (a lost device can always be signed out); other admin writes are still refused there", async () => {
    const orig = G.db.from.bind(G.db);
    const link = { admin_id: ADMIN_ID, test_user_id: "88888888-8888-4888-8888-888888888888", test_cohort_id: TEST_COHORT, mirror_cohort_id: null, active: true };
    G.db.from = ((t: string) => {
      if (t !== "test_mode") return orig(t);
      const q = { select: () => q, or: () => q, eq: () => q, limit: () => q, maybeSingle: () => q, then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: link, error: null }).then(ok) };
      return q;
    }) as typeof G.db.from;
    expect((await createCohort(appReq("/admin/cohorts/create", { ...asAdmin, body: { name: "In test mode" } }), noParams)).status).toBe(403);
    expect((await signOutOne(appReq("/admin/devices/mine/sign-out", { ...asAdmin, body: { kind: "phone", id: "d3" } }), noParams)).status).toBe(200);
    expect((await signOutOthers(appReq("/admin/devices/mine/sign-out-others", { ...asAdmin, body: {} }), noParams)).status).toBe(200);
    expect(G.db.tables.app_devices.find((d) => d.id === "d2")!.active).toBe(true);
  });
  it("a view admin manages their own devices only", async () => {
    const r = await read(await signOutOthers(appReq("/admin/devices/mine/sign-out-others", { ...asView, body: {} }), noParams));
    expect(r.status).toBe(200);
    expect(G.db.tables.app_devices.find((d) => d.id === "d3")!.active).toBe(true);
    expect((await signOutOne(appReq("/admin/devices/mine/sign-out", { ...asView, body: { kind: "phone", id: "d3" } }), noParams)).status).toBe(500);
    expect(G.db.tables.app_devices.find((d) => d.id === "d3")!.active).toBe(true);
  });
});

describe("GET /admin/database-steps", () => {
  it("lists waiting steps; file names for the Super Admin only", async () => {
    G.db.missing.add("lab_runs");
    G.db.tables.feature_flags = [{ key: "osce", status: "off" }];
    const a = await read(await dbSteps(appReq("/admin/database-steps", asAdmin), noParams));
    expect(a.status).toBe(200);
    const lab = a.data.steps.find((s: { id: string }) => s.id === "lab-work");
    expect(lab).toMatchObject({ state: "waiting", file: "2026_12_06_lab_runs.sql" });
    expect(a.data.steps.find((s: { id: string }) => s.id === "testing-lab").state).toBe("waiting");
    const v = await read(await dbSteps(appReq("/admin/database-steps", asView), noParams));
    for (const s of v.data.steps) expect(s.file).toBeUndefined();
    expect(JSON.stringify(v.data)).not.toMatch(/\.sql|clinic_|lab_runs\b|assignment_quizzes|select|alter/i);
    expect((await dbSteps(appReq("/admin/database-steps", { token: STUDENT_TOKEN }), noParams)).status).toBe(403);
  });
});
