import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, DEVICE, STUDENT_ID, STUDENT_TOKEN, appReq, params, profileRow, read } from "@/lib/app-api/test-kit";

/**
 * People in one course from the phone: the website's own people actions run
 * behind every write; this checks the gate (Super Admin writes, View Admin and
 * students refused), the body rules, and that every student and cohort id is
 * checked against this course before the website's action is called.
 */
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const COURSE = "55555555-5555-4555-8555-555555555555";
const OTHER_COURSE = "56555555-5555-4555-8555-555555555555";
const RUNNING = "44444444-4444-4444-8444-444444444444";
const NEXT = "45444444-4444-4444-8444-444444444444";
const ENDED = "42444444-4444-4444-8444-444444444444";
const FOREIGN = "41444444-4444-4444-8444-444444444444";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());

const h = vi.hoisted(() => ({ load: vi.fn(), add: vi.fn(), remove: vi.fn(), change: vi.fn(), newCohort: vi.fn() }));
vi.mock("@/app/(dashboard)/admin/courses/[courseId]/people-actions", () => ({
  loadCoursePeople: h.load,
  addToCourse: h.add,
  removeFromCourse: h.remove,
  changeCohortMembership: h.change,
  newCohortForCourse: h.newCohort,
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET, POST } from "./[id]/people/route";

const WAS = { addedAt: "2026-12-04T18:30:00.000Z", addedBy: null, firstDay: "2026-12-05" };
const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
const id = params({ id: COURSE });
const post = (body: unknown, who: { token: string } = asAdmin) => POST(appReq(`/admin/courses/${COURSE}/people`, { ...who, body }), id);

beforeEach(() => {
  for (const f of Object.values(h)) f.mockReset();
  resetGuard({
    admin_audit_log: [],
    courses: [{ id: COURSE, title: "Clinical Psychology in Practice", is_published: true }, { id: OTHER_COURSE, title: "Other", is_published: true }],
    cohorts: [
      { id: RUNNING, name: "Cohort Two", status: "active", course_id: COURSE, created_at: "2026-11-01T00:00:00Z" },
      { id: NEXT, name: "Cohort Three", status: "upcoming", course_id: COURSE, created_at: "2026-12-01T00:00:00Z" },
      { id: ENDED, name: "Cohort One", status: "ended", course_id: COURSE, created_at: "2026-06-01T00:00:00Z" },
      { id: FOREIGN, name: "Other cohort", status: "active", course_id: OTHER_COURSE, created_at: "2026-06-01T00:00:00Z" },
    ],
    cohort_members: [{ cohort_id: RUNNING, user_id: STUDENT_ID }, { cohort_id: FOREIGN, user_id: STUDENT_ID }],
    lessons: [],
    lesson_cohorts: [],
  });
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", name: "Vik", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: DEVICE, name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
});

describe("GET /admin/courses/:id/people", () => {
  it("answers the website's list; a View Admin can read; a student cannot", async () => {
    h.load.mockResolvedValue({ cohortsReady: true, cohorts: [{ id: RUNNING, name: "Cohort Two", status: "active", members: 1 }], people: [{ id: STUDENT_ID, email: "a@x.org", name: "Asha", cohortIds: [RUNNING], enrolled: true }] });
    const r = await read(await GET(appReq(`/admin/courses/${COURSE}/people`, asView), id));
    expect(r.status).toBe(200);
    expect(r.data.people[0]).toEqual({ id: STUDENT_ID, email: "a@x.org", name: "Asha", cohortIds: [RUNNING], enrolled: true });
    expect(h.load).toHaveBeenCalledWith(COURSE);
    expect((await GET(appReq(`/admin/courses/${COURSE}/people`, { token: STUDENT_TOKEN }), id)).status).toBe(403);
  });
  it("a missing course is not found", async () => {
    const gone = "77777777-7777-4777-8777-777777777777";
    expect((await GET(appReq(`/admin/courses/${gone}/people`, asAdmin), params({ id: gone }))).status).toBe(404);
  });
});

describe("POST /admin/courses/:id/people", () => {
  it("refuses a View Admin and a student before anything changes", async () => {
    expect((await post({ action: "enroll", userIds: [STUDENT_ID] }, asView)).status).toBe(403);
    expect((await post({ action: "enroll", userIds: [STUDENT_ID] }, { token: STUDENT_TOKEN })).status).toBe(403);
    expect(h.add).not.toHaveBeenCalled();
  });
  it("refuses a bad body", async () => {
    expect((await post({ action: "enroll", userIds: [] })).status).toBe(400);
    expect((await post({ action: "enroll", userIds: ["nope"] })).status).toBe(400);
    expect((await post({ action: "fly", userId: STUDENT_ID })).status).toBe(400);
    expect((await post({ action: "newCohort", name: "  " })).status).toBe(400);
    expect((await post({ action: "newCohort", name: "x".repeat(81) })).status).toBe(400);
  });
  it("enrols students into a running cohort through the website's action", async () => {
    h.add.mockResolvedValue({ error: null, added: 1 });
    const r = await read(await post({ action: "enroll", userIds: [STUDENT_ID, STUDENT_ID], cohortId: NEXT }));
    expect(r.data).toEqual({ done: true, added: 1 });
    expect(h.add).toHaveBeenCalledWith(COURSE, [STUDENT_ID], NEXT);
    expect(G.limits).toContain(`app:course-people:${ADMIN_ID}`);
  });
  it("never enrols an admin's account or into another course's cohort or an ended one", async () => {
    expect((await post({ action: "enroll", userIds: [ADMIN_ID] })).status).toBe(404);
    expect((await post({ action: "enroll", userIds: [STUDENT_ID], cohortId: FOREIGN })).status).toBe(404);
    // An ended batch is out of the admin's view, so to a stale screen it is not there.
    expect((await post({ action: "enroll", userIds: [STUDENT_ID], cohortId: ENDED })).status).toBe(404);
    // An old tick in "Batches I see" does not bring it back: only reopening does.
    G.db.tables.feature_flags = [...(G.db.tables.feature_flags ?? []), { key: `batch:${ENDED}`, status: "unlocked" }];
    expect((await post({ action: "enroll", userIds: [STUDENT_ID], cohortId: ENDED })).status).toBe(404);
    expect(h.add).not.toHaveBeenCalled();
  });
  it("unenrols and answers only this course's cohorts they left, for Undo", async () => {
    h.remove.mockResolvedValue({ error: null, was: [{ cohortId: RUNNING, ...WAS }] });
    const r = await read(await post({ action: "unenroll", userId: STUDENT_ID }));
    expect(r.data).toEqual({ done: true, cohortIds: [RUNNING], was: [{ cohortId: RUNNING, ...WAS }] });
    expect(h.remove).toHaveBeenCalledWith(COURSE, STUDENT_ID, [RUNNING]);
  });
  it("moves a student out of one cohort and into another, with their first day", async () => {
    h.change.mockImplementation(async (_c: string, _u: string, _b: string, op: string) => (op === "remove" ? { error: null, was: WAS } : { error: null }));
    expect((await read(await post({ action: "move", userId: STUDENT_ID, from: RUNNING, to: NEXT }))).data).toEqual({ done: true });
    expect(h.change.mock.calls).toEqual([
      [COURSE, STUDENT_ID, RUNNING, "remove"],
      [COURSE, STUDENT_ID, NEXT, "add", WAS],
    ]);
  });
  it("a failed move puts them back where they were", async () => {
    h.change.mockImplementation(async (_c: string, _u: string, cohort: string, op: string) => (cohort === NEXT && op === "add" ? { error: "Could not add them to Cohort Three." } : { error: null, ...(op === "remove" ? { was: WAS } : {}) }));
    const r = await read(await post({ action: "move", userId: STUDENT_ID, from: RUNNING, to: NEXT }));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("Could not add them to Cohort Three.");
    expect(h.change.mock.calls[2]).toEqual([COURSE, STUDENT_ID, RUNNING, "add", WAS]);
  });
  it("refuses a move into another course's cohort (IDOR) and to the same cohort", async () => {
    expect((await post({ action: "move", userId: STUDENT_ID, from: RUNNING, to: FOREIGN })).status).toBe(404);
    expect((await post({ action: "move", userId: STUDENT_ID, from: FOREIGN, to: NEXT })).status).toBe(404);
    expect((await post({ action: "move", userId: STUDENT_ID, from: NEXT, to: NEXT })).status).toBe(400);
    expect(h.change).not.toHaveBeenCalled();
  });
  it("adds to or takes out of one cohort, the website's words on a refusal", async () => {
    h.change.mockResolvedValue({ error: "Already in Cohort Two." });
    const r = await read(await post({ action: "cohort", userId: STUDENT_ID, cohortId: RUNNING, op: "add" }));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("Already in Cohort Two.");
  });
  it("Take out answers what the batch held, and Undo sends it back", async () => {
    h.change.mockResolvedValue({ error: null, was: WAS });
    expect((await read(await post({ action: "cohort", userId: STUDENT_ID, cohortId: RUNNING, op: "remove" }))).data).toEqual({ done: true, was: [{ cohortId: RUNNING, ...WAS }] });
    h.change.mockResolvedValue({ error: null });
    await post({ action: "cohort", userId: STUDENT_ID, cohortId: RUNNING, op: "add", was: WAS });
    expect(h.change).toHaveBeenLastCalledWith(COURSE, STUDENT_ID, RUNNING, "add", WAS);
  });
  it("makes a new cohort for the course", async () => {
    h.newCohort.mockResolvedValue({ error: null, id: "c-new" });
    const r = await read(await post({ action: "newCohort", name: " Cohort Four ", shareExisting: true }));
    expect(r.data).toEqual({ done: true, id: "c-new" });
    expect(h.newCohort).toHaveBeenCalledWith(COURSE, "Cohort Four", true);
    expect((await post({ action: "newCohort", name: "Test mode cohort" })).status).toBe(400);
  });
});
