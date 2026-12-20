import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { draftOf, editPatch, undoPatch } from "@/lib/clinic/calendar";
import { GET as listRoute } from "./sessions/route";
import { PATCH as patchRoute } from "./sessions/[id]/route";

/**
 * The calendar's Edit: any field of one session, cohorts too, with Undo (the
 * same fields sent back). Students hear about what changes for them; a View
 * Admin and a student cannot edit; a bad body says which field.
 */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const OTHER = "c0c0c0c0-0000-4000-8000-000000000002";
const PEER = "44444444-4444-4444-8444-444444444444";
const OUTSIDER = "33333333-3333-4333-8333-333333333333";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const CLASS = "5e5e5e5e-0000-4000-8000-000000000001"; // Tue 22 Dec, 10:00 to 12:00
const NOW = Date.parse("2026-12-20T06:30:00Z"); // Sun 20 Dec, 12:00 in India

const token = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 3 * 86400 })).toString("base64url")}.sig`;
let T: { admin: string; view: string; student: string };

function seed() {
  resetGuard({
    profiles: [
      profileRow(),
      profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
      profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
      profileRow({ id: PEER, email: "peer@example.com", name: "Peer", roll_number: "R2" }),
      profileRow({ id: OUTSIDER, email: "out@example.com", name: "Out", roll_number: "R9" }),
    ],
    app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
    cohorts: [
      { id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" },
      { id: OTHER, name: "Cohort 1", created_at: "2026-01-01T00:00:00Z" },
    ],
    cohort_members: [
      { cohort_id: COHORT, user_id: STUDENT_ID, added_at: "2026-11-01T00:00:00Z" },
      { cohort_id: COHORT, user_id: PEER, added_at: "2026-11-01T00:00:00Z" },
      { cohort_id: OTHER, user_id: OUTSIDER, added_at: "2026-11-01T00:00:00Z" },
    ],
    clinic_sessions: [
      { id: CLASS, cohort_ids: [COHORT], slot_id: null, date: "2026-12-22", start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: "DAY 3", place: "Room 1", online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null },
    ],
    clinic_timetable_slots: [],
    clinic_day_notes: [],
    clinic_session_secrets: [],
    clinic_attendance: [],
    clinic_leave_requests: [],
    clinic_opd_assignments: [],
    notifications: [],
  });
  T = { admin: token("a"), view: token("v"), student: token("s") };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
}

const patch = (tok: string, body: unknown, id = CLASS) => patchRoute(appReq(`/clinic/admin/sessions/${id}`, { token: tok, body, method: "PATCH" }), params({ id }) as never).then(read);
const notices = () => (G.db.tables.notifications ?? []).map((n) => `${n.user_id}:${n.title}`).sort();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("calendar edit: who may", () => {
  it("only the Super Admin edits; a View Admin reads the month", async () => {
    expect((await patch(T.view, { title: "x" })).status).toBe(403);
    expect((await patch(T.student, { title: "x" })).status).toBe(403);
    const month = await listRoute(appReq(`/clinic/admin/sessions?cohort=${COHORT}&from=2026-11-30&to=2027-01-03`, { token: T.view }), noParams as never).then(read);
    expect(month.status).toBe(200);
    expect(month.data.sessions.map((s: { id: string }) => s.id)).toEqual([CLASS]);
  });
  it("bad bodies say which field", async () => {
    const r = await patch(T.admin, { cohortIds: [] });
    expect(r.status).toBe(400);
    expect((await patch(T.admin, { cohortIds: ["c0c0c0c0-0000-4000-8000-00000000000f"] })).status).toBe(400);
    expect((await patch(T.admin, { start: "25:00" })).status).toBe(400);
    expect((await patch(T.admin, { end: "09:00" })).status).toBe(400);
    expect((await patch(T.admin, { onlineLink: "javascript:alert(1)" })).status).toBe(400);
  });
});

describe("calendar edit: save, notices and undo", () => {
  it("a new place tells the cohort; Undo puts it back", async () => {
    const before = { ...draftOf({ title: "DAY 3", date: "2026-12-22", start: "10:00", end: "12:00", kind: "class", place: "Room 1", onlineLink: null, cohortIds: [COHORT], compulsory: true }), place: "Room 1", onlineLink: "" };
    const p = editPatch({ ...before, place: "Room 1", onlineLink: null }, { ...before, place: "Room 2" });
    const r = await patch(T.admin, { ...p, notify: true });
    expect(r.status).toBe(200);
    expect(r.data.place).toBe("Room 2");
    expect(notices()).toEqual([`${PEER}:Changed: DAY 3`, `${STUDENT_ID}:Changed: DAY 3`].sort());
    const back = await patch(T.admin, { ...undoPatch({ ...before, place: "Room 1", onlineLink: null }, p), notify: true });
    expect(back.data.place).toBe("Room 1");
  });

  it("a move with notice, then Undo moves it back (both told)", async () => {
    const r = await patch(T.admin, { date: "2026-12-23", start: "11:00", end: "13:00", notify: true });
    expect(r.data).toMatchObject({ date: "2026-12-23", start: "11:00", movedFrom: "2026-12-22 10:00" });
    expect(notices()).toEqual([`${PEER}:Moved: DAY 3`, `${STUDENT_ID}:Moved: DAY 3`].sort());
    G.db.tables.notifications = [];
    const back = await patch(T.admin, { date: "2026-12-22", start: "10:00", end: "12:00", notify: true });
    expect(back.data).toMatchObject({ date: "2026-12-22", start: "10:00", end: "12:00" });
    expect(notices()).toHaveLength(2);
  });

  it("a move without notice tells nobody", async () => {
    await patch(T.admin, { start: "10:30", notify: false });
    expect(notices()).toEqual([]);
  });

  it("changing cohorts: the new cohort hears of a new session, the old one hears it is cancelled", async () => {
    const r = await patch(T.admin, { cohortIds: [OTHER], notify: true });
    expect(r.status).toBe(200);
    expect(r.data.cohortIds).toEqual([OTHER]);
    expect(notices()).toEqual([`${OUTSIDER}:New session: DAY 3`, `${PEER}:Cancelled: DAY 3`, `${STUDENT_ID}:Cancelled: DAY 3`].sort());
    G.db.tables.notifications = [];
    const both = await patch(T.admin, { cohortIds: [OTHER, COHORT], notify: true });
    expect(both.data.cohortIds.sort()).toEqual([COHORT, OTHER].sort());
    expect(notices()).toEqual([`${PEER}:New session: DAY 3`, `${STUDENT_ID}:New session: DAY 3`].sort());
  });

  it("cancel and restore, each with Undo", async () => {
    expect((await patch(T.admin, { status: "cancelled", notify: true })).data.status).toBe("cancelled");
    expect(notices()).toEqual([`${PEER}:Cancelled: DAY 3`, `${STUDENT_ID}:Cancelled: DAY 3`].sort());
    G.db.tables.notifications = [];
    expect((await patch(T.admin, { status: "scheduled", notify: true })).data.status).toBe("scheduled");
    expect(notices()).toEqual([`${PEER}:Back on: DAY 3`, `${STUDENT_ID}:Back on: DAY 3`].sort());
  });
});
