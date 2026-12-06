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
import { showCode } from "@/lib/clinic/qr";
import { NOT_STARTED_MESSAGE, PRESS_START_MESSAGE } from "@/lib/clinic/tracking";
import { POST as identifyRoute } from "../scan/identify/route";
import { POST as confirmRoute } from "../scan/confirm/route";
import { POST as legacyScan } from "../scan/route";
import { GET as myAttendance } from "../attendance/route";
import { GET as todayRoute } from "../today/route";
import { POST as trackingRoute } from "./sessions/[id]/tracking/route";
import { POST as bulkRoute } from "./sessions/[id]/attendance/bulk/route";
import { POST as onTimeRoute } from "./sessions/[id]/attendance/on-time/route";
import { GET as csvRoute } from "./sessions/[id]/attendance/csv/route";
import { GET as liveRoute } from "./sessions/[id]/attendance/route";
import { GET as codeRoute } from "./sessions/[id]/code/route";
import { GET as listRoute } from "./attendance/sessions/route";
import { GET as overviewRoute } from "./overview/route";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const PEER = "44444444-4444-4444-8444-444444444444";
const THIRD = "66666666-6666-4666-8666-666666666666";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const CLASS = "5e5e5e5e-0000-4000-8000-000000000001"; // today 08:00 to 10:00, tracking ready
const OLD = "5e5e5e5e-0000-4000-8000-000000000002"; // today 08:00 to 10:00, before the database step
const YESTERDAY = "5e5e5e5e-0000-4000-8000-000000000003";
const SECRET = "a".repeat(64);

/** 16 Nov 2026 in India. */
const ist = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number) as [number, number];
  return Date.parse("2026-11-16T00:00:00Z") + (h * 60 + m - 330) * 60_000;
};
const NOW = ist("08:05");
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 3 * 86400 })).toString("base64url")}.sig`;
const T = { student: tok("s"), peer: tok("p"), third: tok("t"), admin: tok("a"), view: tok("v") };

const TRACK = { tracking_started_at: null, tracking_started_by: null, tracking_stopped_at: null, tracking_stopped_by: null };
const session = (id: string, date: string, title: string, over: Record<string, unknown> = {}) => ({
  id, cohort_ids: [COHORT], slot_id: null, date, start_time: "08:00:00", end_time: "10:00:00", kind: "class", title,
  place: "Room 2", online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null, ...over,
});

function seed() {
  const people = [STUDENT_ID, PEER, THIRD, ADMIN_ID, VIEW_ID];
  resetGuard({
    profiles: [
      profileRow(),
      profileRow({ id: PEER, email: "peer@example.com", name: "Peer Two", roll_number: "R2" }),
      profileRow({ id: THIRD, email: "third@example.com", name: "Third Student", roll_number: "R3" }),
      profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
      profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
    ],
    app_devices: people.map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
    cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
    cohort_members: [STUDENT_ID, PEER, THIRD].map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
    clinic_sessions: [
      session(CLASS, "2026-11-16", "Case formulation", TRACK),
      session(OLD, "2026-11-16", "Ward round"),
      session(YESTERDAY, "2026-11-15", "Psychopathology seminar", { ...TRACK, kind: "online_class" }),
    ],
    clinic_session_secrets: [CLASS, OLD].map((id) => ({ session_id: id, secret: SECRET, opened_by: ADMIN_ID, opened_at: "2026-11-16T02:00:00Z" })),
    clinic_attendance: [],
    clinic_timetable_slots: [],
    clinic_day_notes: [],
    clinic_leave_requests: [],
    clinic_leave_allowances: [],
    clinic_leave_allowance_log: [],
    clinic_opd_prefs: [],
    clinic_case_quotas: [],
    clinic_case_extras: [],
    clinic_opd_assignments: [],
    clinic_case_logs: [],
    clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: "2026-11-09", end_date: "2026-12-11", late_minutes: 10, holidays: [], freeze_days: 7 }],
  });
  for (const [t, id, email] of [[T.student, STUDENT_ID, "asha@example.com"], [T.peer, PEER, "peer@example.com"], [T.third, THIRD, "third@example.com"], [T.admin, ADMIN_ID, "owner@example.com"], [T.view, VIEW_ID, "view@example.com"]] as const) G.users[t] = { id, email };
}

const at = (ms: number) => vi.setSystemTime(ms);
type Fn = (r: Request, c: never) => Promise<Response>;
const post = (fn: Fn, path: string, t: string, body: unknown, id?: string) => fn(appReq(path, { token: t, body, method: "POST" }), (id ? params({ id }) : noParams) as never).then(read);
const get = (fn: Fn, path: string, t: string, id?: string) => fn(appReq(path, { token: t }), (id ? params({ id }) : noParams) as never).then(read);
const qr = (id: string) => showCode(SECRET, id, Date.now()).qr;
/** Identify then confirm IN, as the phone does. */
async function scanIn(t: string, id = CLASS) {
  const i = await post(identifyRoute, "/clinic/scan/identify", t, { token: qr(id) });
  if (i.status !== 200) return i;
  return post(confirmRoute, "/clinic/scan/confirm", t, { ticket: i.data.ticket, direction: "in", attemptId: `attempt-${t.slice(0, 4)}-in` });
}
const track = (action: string, t = T.admin, id = CLASS) => post(trackingRoute, `/clinic/admin/sessions/${id}/tracking`, t, { action }, id);
const live = (id = CLASS) => get(liveRoute, `/clinic/admin/sessions/${id}/attendance`, T.admin, id);
const row = (l: { data: { rows: { userId: string }[] } }, u: string) => l.data.rows.find((r) => r.userId === u) as Record<string, unknown>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  at(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("Start tracking", () => {
  it("refuses every scan before Start, with the plain message, and the code is not shown", async () => {
    const r = await scanIn(T.student);
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe(NOT_STARTED_MESSAGE);
    expect(r.error!.details!.reason).toBe("not_open_yet");
    const typed = await post(identifyRoute, "/clinic/scan/identify", T.student, { code: showCode(SECRET, CLASS, Date.now()).code });
    expect(typed.status).toBe(400); // a typed code only matches sessions taking scans
    const old = await post(legacyScan, "/clinic/scan", T.student, { token: qr(CLASS), direction: "in" });
    expect(old.status).toBe(409);
    expect(old.error!.message).toBe(NOT_STARTED_MESSAGE);
    const code = await get(codeRoute, `/clinic/admin/sessions/${CLASS}/code`, T.admin, CLASS);
    expect(code.status).toBe(409);
    expect(code.error!.message).toBe(PRESS_START_MESSAGE);
    expect(code.error!.details!.reason).toBe("not_started");
    expect(G.db.tables.clinic_attendance).toHaveLength(0);
    const l = await live();
    expect(l.data.tracking).toMatchObject({ ready: true, state: "not_started", canStart: true, line: "Not started" });
  });

  it("a late Start: on time within the grace after the press, late after it; every view agrees", async () => {
    at(ist("08:30"));
    const s = await track("start");
    expect(s.status).toBe(200);
    expect(s.data.tracking).toMatchObject({ state: "tracking", line: "Tracking since 8:30 am", startedAt: new Date(ist("08:30")).toISOString() });
    expect(G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)!.tracking_started_by).toBe(ADMIN_ID);
    expect((await get(codeRoute, `/clinic/admin/sessions/${CLASS}/code`, T.admin, CLASS)).status).toBe(200);

    at(ist("08:38"));
    const onTime = await scanIn(T.student);
    expect(onTime.status).toBe(200);
    expect(onTime.data.late).toBe(false);
    at(ist("08:45"));
    const late = await scanIn(T.peer);
    expect(late.data.late).toBe(true);

    // A second Start never moves the start time.
    expect((await track("start")).data.tracking.startedAt).toBe(new Date(ist("08:30")).toISOString());

    const l = await live();
    expect(row(l, STUDENT_ID)).toMatchObject({ late: false });
    expect(row(l, PEER)).toMatchObject({ late: true });
    expect(l.data.counts.late).toBe(1);
    expect(l.data.tracking.onTimeUntil).toBe(new Date(ist("08:40")).toISOString());

    at(ist("12:00"));
    const mine = await get(myAttendance, "/clinic/attendance", T.student);
    const peer = await get(myAttendance, "/clinic/attendance", T.peer);
    const pick = (r: { data: { sessions: { id: string; my: { late: boolean } }[] } }) => r.data.sessions.find((x) => x.id === CLASS)!.my.late;
    expect(pick(mine)).toBe(false);
    expect(pick(peer)).toBe(true);
    const csv = await get(csvRoute, `/clinic/admin/sessions/${CLASS}/attendance/csv`, T.admin, CLASS);
    expect(csv.data.filename).toBe("2026-11-16 Case formulation.csv");
    expect(csv.data.csv).toContain("Peer Two,R2,Late,08:45,,,Yes");
  });

  it("Stop ends check-in, check-out stays open; Resume opens check-in again", async () => {
    at(ist("08:30"));
    await track("start");
    at(ist("08:35"));
    await scanIn(T.student);
    at(ist("09:00"));
    expect((await track("stop")).data.tracking).toMatchObject({ state: "stopped" });
    const late = await post(identifyRoute, "/clinic/scan/identify", T.peer, { token: qr(CLASS) });
    expect(late.status).toBe(200);
    expect(late.data.in).toMatchObject({ allowed: false });
    const tryIn = await post(confirmRoute, "/clinic/scan/confirm", T.peer, { ticket: late.data.ticket, direction: "in", attemptId: "attempt-peer-in" });
    expect(tryIn.status).toBe(409);
    const out = await post(identifyRoute, "/clinic/scan/identify", T.student, { token: qr(CLASS) });
    expect(out.data.out).toMatchObject({ allowed: true });
    expect((await post(confirmRoute, "/clinic/scan/confirm", T.student, { ticket: out.data.ticket, direction: "out", attemptId: "attempt-stud-out" })).status).toBe(200);
    // Students: someone not in yet sees nothing to scan; someone in can still scan out.
    const open = async (t: string) => (await get(todayRoute, "/clinic/today", t)).data.sessions.find((x: { id: string }) => x.id === CLASS).open;
    expect(await open(T.peer)).toBe(false);
    expect(await open(T.student)).toBe(true);
    expect((await track("resume")).data.tracking.state).toBe("tracking");
    expect(await open(T.peer)).toBe(true);
    expect((await scanIn(T.peer)).status).toBe(200);
  });

  it("an early Start never makes anyone late before the planned start", async () => {
    at(ist("07:45"));
    await track("start");
    at(ist("07:56"));
    expect((await scanIn(T.student)).data.late).toBe(false);
    at(ist("08:12"));
    expect((await scanIn(T.peer)).data.late).toBe(true);
  });

  it("Start again after Stop is refused once the session is over", async () => {
    at(ist("08:30"));
    await track("start");
    await track("stop");
    at(ist("11:30"));
    const r = await track("start");
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe("This session is over. Mark students by hand instead.");
    expect((await track("resume")).status).toBe(409);
  });
});

describe("marks by the admin", () => {
  it("mark everyone on time: who checked in, then everyone expected; who did it is kept; undo with the late rule", async () => {
    at(ist("08:00"));
    await track("start");
    at(ist("08:30"));
    await scanIn(T.peer); // late
    const r = await post(onTimeRoute, `/clinic/admin/sessions/${CLASS}/attendance/on-time`, T.admin, { scope: "checked_in" }, CLASS);
    expect(r.status).toBe(200);
    expect(r.data.changed).toBe(1);
    expect(row(r.data.live ? { data: r.data.live } : r, PEER)).toMatchObject({ late: false, onTime: true, onTimeBy: "Owner" });
    expect(G.db.tables.clinic_attendance!.find((a) => a.user_id === PEER)).toMatchObject({ on_time: true, on_time_by: ADMIN_ID, on_time_at: new Date(ist("08:30")).toISOString() });

    const all = await post(onTimeRoute, `/clinic/admin/sessions/${CLASS}/attendance/on-time`, T.admin, { scope: "expected" }, CLASS);
    expect(all.data.changed).toBe(2);
    const l = { data: all.data.live };
    for (const u of [STUDENT_ID, THIRD]) expect(row(l, u)).toMatchObject({ inAt: new Date(ist("08:00")).toISOString(), late: false, onTime: true, manual: true });
    expect(all.data.live.counts).toMatchObject({ in: 3, late: 0, missing: 0 });

    const undo = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [PEER], action: "late_rule" }, CLASS);
    expect(row({ data: undo.data.live }, PEER)).toMatchObject({ late: true, onTime: false });
  });

  it("bulk marks: in at a chosen time counted on time, out for the selection, the ones that make no sense are skipped", async () => {
    at(ist("08:00"));
    await track("start");
    at(ist("09:00"));
    const inAt = new Date(ist("08:50")).toISOString();
    const a = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [STUDENT_ID, PEER], action: "in", at: inAt, onTime: true, note: "Phone dead" }, CLASS);
    expect(a.status).toBe(200);
    expect(a.data).toMatchObject({ changed: 2, skipped: 0 });
    expect(row({ data: a.data.live }, STUDENT_ID)).toMatchObject({ inAt, late: false, onTime: true, manual: true, note: "Phone dead" });
    const out = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [STUDENT_ID, PEER, THIRD], action: "out", at: new Date(ist("09:50")).toISOString() }, CLASS);
    expect(out.data).toMatchObject({ changed: 2, skipped: 1 });
    const late = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [THIRD], action: "in", at: inAt, onTime: false }, CLASS);
    expect(row({ data: late.data.live }, THIRD)).toMatchObject({ late: true });
    const clear = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [STUDENT_ID, PEER, THIRD], action: "clear" }, CLASS);
    expect(clear.data.changed).toBe(3);
    expect(G.db.tables.clinic_attendance).toHaveLength(0);
    const bad = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: ["33333333-3333-4333-8333-333333333333"], action: "in" }, CLASS);
    expect(bad.status).toBe(400);
    const outside = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [PEER], action: "in", at: new Date(ist("06:00")).toISOString() }, CLASS);
    expect(outside.status).toBe(400);
  });
});

describe("before the database step", () => {
  it("falls back cleanly: the old window and late rule, Start and on time say not ready, marks by hand still work", async () => {
    const r = await scanIn(T.student, OLD);
    expect(r.status).toBe(200);
    expect(r.data.late).toBe(false);
    const s = await track("start", T.admin, OLD);
    expect(s.status).toBe(409);
    expect(s.error!.details!.reason).toBe("not_ready");
    const l = await live(OLD);
    expect(l.data.tracking).toMatchObject({ ready: false, state: "legacy", canStart: false });
    expect(row(l, STUDENT_ID).onTime).toBeUndefined();
    expect((await post(onTimeRoute, `/clinic/admin/sessions/${OLD}/attendance/on-time`, T.admin, { scope: "checked_in" }, OLD)).error!.details!.reason).toBe("not_ready");
    expect((await post(bulkRoute, `/clinic/admin/sessions/${OLD}/attendance/bulk`, T.admin, { userIds: [PEER], action: "in", onTime: true }, OLD)).status).toBe(409);
    const hand = await post(bulkRoute, `/clinic/admin/sessions/${OLD}/attendance/bulk`, T.admin, { userIds: [PEER], action: "in" }, OLD);
    expect(hand.data.changed).toBe(1);
    // Students see their day as always.
    at(ist("12:00"));
    expect((await get(myAttendance, "/clinic/attendance", T.student)).status).toBe(200);
  });
});

describe("attendance by session", () => {
  it("lists sessions by the owner's own title, newest first, finds by name and kind", async () => {
    const r = await get(listRoute, "/clinic/admin/attendance/sessions", T.admin);
    expect(r.status).toBe(200);
    const titles = r.data.sessions.map((s: { title: string }) => s.title);
    expect([...titles].sort()).toEqual(["Case formulation", "Psychopathology seminar", "Ward round"]);
    expect(titles[2]).toBe("Psychopathology seminar");
    expect(r.data.sessions.find((s: { id: string }) => s.id === CLASS).counts).toMatchObject({ expected: 3 });
    const q = await get(listRoute, "/clinic/admin/attendance/sessions?q=seminar", T.admin);
    expect(q.data.sessions.map((s: { id: string }) => s.id)).toEqual([YESTERDAY]);
    const back = await get(listRoute, "/clinic/admin/attendance/sessions?from=2026-11-16&to=2026-11-10", T.admin);
    expect(back.status).toBe(400);
    expect(back.error!.message).toBe("The end date is before the start date.");
    const k = await get(listRoute, "/clinic/admin/attendance/sessions?kind=online_class&from=2026-11-15&to=2026-11-15", T.admin);
    expect(k.data.sessions.map((s: { id: string }) => s.id)).toEqual([YESTERDAY]);
    const ov = await get(overviewRoute, "/clinic/admin/overview", T.admin);
    expect(ov.data.sessions.find((s: { id: string }) => s.id === CLASS).tracking).toMatchObject({ ready: true, state: "not_started" });
  });
});

describe("who may do what", () => {
  it("students cannot call admin actions; a View Admin reads but never writes", async () => {
    for (const t of [T.student, T.view]) {
      expect((await track("start", t)).status).toBe(403);
      expect((await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, t, { userIds: [STUDENT_ID], action: "in" }, CLASS)).status).toBe(403);
      expect((await post(onTimeRoute, `/clinic/admin/sessions/${CLASS}/attendance/on-time`, t, { scope: "expected" }, CLASS)).status).toBe(403);
    }
    expect((await get(csvRoute, `/clinic/admin/sessions/${CLASS}/attendance/csv`, T.student, CLASS)).status).toBe(403);
    expect((await get(listRoute, "/clinic/admin/attendance/sessions", T.student)).status).toBe(403);
    expect((await get(listRoute, "/clinic/admin/attendance/sessions", T.view)).status).toBe(200);
    expect(G.db.tables.clinic_attendance).toHaveLength(0);
    expect(G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)!.tracking_started_at).toBeNull();
  });
});
