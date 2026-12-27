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
import { ENDED_CODE_MESSAGE, ENDED_MESSAGE, NOT_STARTED_MESSAGE, PRESS_START_MESSAGE } from "@/lib/clinic/tracking";
import { POST as identifyRoute } from "../scan/identify/route";
import { POST as confirmRoute } from "../scan/confirm/route";
import { POST as legacyScan } from "../scan/route";
import { GET as myAttendance } from "../attendance/route";
import { GET as todayRoute } from "../today/route";
import { POST as trackingRoute } from "./sessions/[id]/tracking/route";
import { POST as bulkRoute } from "./sessions/[id]/attendance/bulk/route";
import { POST as onTimeRoute } from "./sessions/[id]/attendance/on-time/route";
import { GET as csvRoute } from "./sessions/[id]/attendance/csv/route";
import { POST as checkOutAllRoute } from "./sessions/[id]/attendance/check-out-all/route";
import { POST as fullRoute } from "./sessions/[id]/attendance/full/route";
import { GET as liveRoute, POST as manualRoute } from "./sessions/[id]/attendance/route";
import { GET as codeRoute } from "./sessions/[id]/code/route";
import { GET as listRoute } from "./attendance/sessions/route";
import { GET as rangeCsvRoute } from "./attendance/csv/route";
import { GET as overviewRoute } from "./overview/route";
import { GET as trackersRoute } from "./trackers/route";
import { GET as teamsRoute } from "./opd/teams/route";
import { POST as leavingRoute } from "./sessions/[id]/leaving/route";
import { POST as dayUndoRoute } from "./opd/day/undo/route";
import { GET as papersFirstRead, PUT as papersFirstRoute } from "./opd/papers-first/route";
import { GET as leaveInfoRoute, POST as leaveRoute } from "../sessions/[id]/leave/route";
import { POST as leaveUndoRoute } from "@/app/api/app/v1/clinic/sessions/[id]/leave/undo/route";
import { GET as dayRoute, POST as dayTapRoute } from "../opd/day/route";
import { POST as leftWhenRoute } from "../opd/day/left-when/route";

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

describe("end of session: check everyone out, give full attendance", () => {
  const leaveFor = (u: string, id: string) => ({ id: `lv-${u}`, user_id: u, cohort_id: COHORT, kind: "leave", session_ids: [id], leave_at: null, reason: "Ill", status: "approved", over_limit: false, assignment_id: null, decided_by: ADMIN_ID, decided_at: "2026-11-15T00:00:00Z", decision_note: null, created_at: "2026-11-14T00:00:00Z" });
  const coa = (t: string, body: unknown = {}, id = CLASS) => post(checkOutAllRoute, `/clinic/admin/sessions/${id}/attendance/check-out-all`, t, body, id);
  const full = (t: string, scope: string, id = CLASS) => post(fullRoute, `/clinic/admin/sessions/${id}/attendance/full`, t, { scope }, id);
  const end = new Date(ist("10:00")).toISOString();
  const start = new Date(ist("08:00")).toISOString();

  it("check everyone out: at the planned end once it is over, by hand with who; leave untouched; nobody left with no scan out", async () => {
    at(ist("08:00"));
    await track("start");
    at(ist("08:05"));
    await scanIn(T.student);
    await scanIn(T.peer);
    await scanIn(T.third);
    G.db.tables.clinic_leave_requests!.push(leaveFor(THIRD, CLASS));
    at(ist("11:30"));
    const r = await coa(T.admin);
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ changed: 2, skipped: 1 });
    for (const u of [STUDENT_ID, PEER]) expect(row({ data: r.data.live }, u)).toMatchObject({ outAt: end, manual: true, status: "present" });
    expect(G.db.tables.clinic_attendance!.find((a) => a.user_id === PEER)).toMatchObject({ out_method: "manual", marked_by: ADMIN_ID });
    expect(G.db.tables.clinic_attendance!.find((a) => a.user_id === THIRD)!.out_at ?? null).toBeNull();
    expect(r.data.live.rows.some((x: { status: string }) => x.status === "no_scan_out")).toBe(false);
    // A second press finds nothing left to do.
    expect((await coa(T.admin)).data).toMatchObject({ changed: 0 });
  });

  it("check everyone out while running: now, or the time chosen", async () => {
    at(ist("08:00"));
    await track("start");
    await scanIn(T.student);
    await scanIn(T.peer);
    at(ist("09:00"));
    const one = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [PEER], action: "out", at: new Date(ist("08:30")).toISOString() }, CLASS);
    expect(one.status).toBe(200);
    const r = await coa(T.admin, { at: new Date(ist("08:50")).toISOString() });
    expect(r.data.changed).toBe(1);
    expect(row({ data: r.data.live }, STUDENT_ID).outAt).toBe(new Date(ist("08:50")).toISOString());
    expect(row({ data: r.data.live }, PEER).outAt).toBe(new Date(ist("08:30")).toISOString());
  });

  it("give full attendance to everyone expected: in at the start, out at the end, on time; leave untouched; undo with late rule and clear", async () => {
    G.db.tables.clinic_leave_requests!.push(leaveFor(THIRD, CLASS));
    at(ist("08:00"));
    await track("start");
    at(ist("08:30"));
    await scanIn(T.peer); // late
    at(ist("11:00"));
    const r = await full(T.admin, "expected");
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ changed: 2, onTimeSaved: true });
    const l = { data: r.data.live };
    expect(row(l, STUDENT_ID)).toMatchObject({ inAt: start, outAt: end, late: false, onTime: true, mark: "present" });
    expect(row(l, PEER)).toMatchObject({ inAt: new Date(ist("08:30")).toISOString(), outAt: end, late: false, onTime: true });
    expect(row(l, THIRD)).toMatchObject({ status: "on_leave", inAt: null });
    expect(r.data.live.counts).toMatchObject({ late: 0, missing: 0 });
    const undo = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [PEER], action: "late_rule" }, CLASS);
    expect(row({ data: undo.data.live }, PEER)).toMatchObject({ late: true });
    const clear = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [STUDENT_ID], action: "clear" }, CLASS);
    expect(row({ data: clear.data.live }, STUDENT_ID).inAt).toBeNull();
  });

  it("give full attendance to who checked in only", async () => {
    at(ist("08:00"));
    await track("start");
    await scanIn(T.student);
    at(ist("11:00"));
    const r = await full(T.admin, "checked_in");
    expect(r.data.changed).toBe(1);
    expect(row({ data: r.data.live }, STUDENT_ID)).toMatchObject({ outAt: end, onTime: true });
    expect(row({ data: r.data.live }, PEER).inAt).toBeNull();
  });

  it("give full attendance is refused before the start and on a future day; while running it writes no check-out", async () => {
    at(ist("07:00"));
    const early = await full(T.admin, "expected");
    expect(early.status).toBe(409);
    expect(early.error!.message).toBe("This session has not started yet. Give full attendance once it has.");
    const tomorrow = "5e5e5e5e-0000-4000-8000-000000000009";
    G.db.tables.clinic_sessions!.push({ ...G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)!, id: tomorrow, date: "2026-11-17" });
    expect((await full(T.admin, "expected", tomorrow)).status).toBe(409);
    at(ist("08:00"));
    await track("start");
    at(ist("09:00"));
    const r = await full(T.admin, "expected");
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ changed: 3, outLater: true });
    for (const u of [STUDENT_ID, PEER, THIRD]) expect(row({ data: r.data.live }, u)).toMatchObject({ inAt: start, outAt: null, onTime: true });
    expect(G.db.tables.clinic_attendance!.every((x) => !x.out_at)).toBe(true);
  });

  it("the live answer carries the counts the presses act on", async () => {
    G.db.tables.clinic_leave_requests!.push(leaveFor(THIRD, CLASS));
    at(ist("08:00"));
    await track("start");
    await scanIn(T.student);
    expect((await live()).data.endCounts).toEqual({ checkOut: 1, checkedIn: 1, expected: 2 });
  });

  it("Remove check-out: only a check-out added by hand, the scan in stays", async () => {
    at(ist("08:00"));
    await track("start");
    await scanIn(T.student);
    await scanIn(T.peer);
    at(ist("09:00"));
    const out = await post(identifyRoute, "/clinic/scan/identify", T.peer, { token: qr(CLASS) });
    await post(confirmRoute, "/clinic/scan/confirm", T.peer, { ticket: out.data.ticket, direction: "out", attemptId: "attempt-peer-out" });
    await coa(T.admin);
    const r = await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [STUDENT_ID, PEER], action: "clear_out" }, CLASS);
    expect(r.data).toMatchObject({ changed: 1, skipped: 1 });
    expect(row({ data: r.data.live }, STUDENT_ID)).toMatchObject({ inAt: start, outAt: null });
    expect(row({ data: r.data.live }, PEER).outAt).toBe(new Date(ist("09:00")).toISOString());
    for (const t of [T.student, T.view]) expect((await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, t, { userIds: [STUDENT_ID], action: "clear_out" }, CLASS)).status).toBe(403);
  });

  it("before the database step: check everyone out works; full attendance fills the times and says on time is not saved", async () => {
    await scanIn(T.student, OLD);
    at(ist("11:00"));
    const c = await coa(T.admin, {}, OLD);
    expect(c.status).toBe(200);
    expect(c.data.changed).toBe(1);
    const f = await full(T.admin, "expected", OLD);
    expect(f.status).toBe(200);
    expect(f.data).toMatchObject({ changed: 2, onTimeSaved: false });
    expect(row({ data: f.data.live }, PEER)).toMatchObject({ inAt: start, outAt: end });
    expect(G.db.tables.clinic_attendance!.some((a) => "on_time" in a)).toBe(false);
  });

  it("students and View Admin cannot use either", async () => {
    for (const t of [T.student, T.view]) {
      expect((await coa(t)).status).toBe(403);
      expect((await full(t, "expected")).status).toBe(403);
    }
    expect(G.db.tables.clinic_attendance).toHaveLength(0);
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

  it("exports every session between two dates in one file, oldest first, formula-safe; Super Admin only", async () => {
    G.db.tables.clinic_attendance!.push({ id: "att1", session_id: YESTERDAY, user_id: PEER, in_at: new Date(Date.parse("2026-11-15T02:35:00Z")).toISOString(), out_at: null, in_method: "manual", out_method: null, note: "=HYPERLINK(1)", marked_by: ADMIN_ID, updated_at: "2026-11-15T02:35:00Z" });
    const r = await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-11-15&to=2026-11-16", T.admin);
    expect(r.status).toBe(200);
    expect(r.data.sessions).toBe(3);
    expect(r.data.filename).toBe("Cohort 2 attendance 2026-11-15 to 2026-11-16.csv");
    const lines = (r.data.csv as string).trim().split("\r\n");
    expect(lines[0]!.startsWith("Session,Date,Day,Planned")).toBe(true);
    expect(lines.filter((l) => l.startsWith("Session,"))).toHaveLength(1);
    expect(lines).toHaveLength(1 + 3 * 3);
    expect(lines[1]!.startsWith("Psychopathology seminar,2026-11-15")).toBe(true);
    expect(r.data.csv).toContain("'=HYPERLINK(1)");
    // A note with an empty line inside stays whole (quoted), not cut into rows.
    (G.db.tables.clinic_attendance!.at(-1) as Record<string, unknown>).note = "Phone dead\r\n\r\nCame at 9";
    const multi = await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-11-15&to=2026-11-16", T.admin);
    expect(multi.data.csv).toContain('"Phone dead\r\n\r\nCame at 9"');
    const one = await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-11-16&to=2026-11-16", T.admin);
    expect(one.data.sessions).toBe(2);
    const none = await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-12-01&to=2026-12-02", T.admin);
    expect(none.data.sessions).toBe(0);
    expect((none.data.csv as string).trim().split("\r\n")).toHaveLength(1);
    expect((await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-11-16&to=2026-11-10", T.admin)).status).toBe(400);
    expect((await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-01-01&to=2026-11-16", T.admin)).error!.message).toBe("Pick 186 days or fewer.");
    expect((await get(rangeCsvRoute, "/clinic/admin/attendance/csv?to=2026-11-16", T.admin)).status).toBe(400);
    expect((await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-11-15&to=2026-11-16", T.view)).status).toBe(403);
    expect((await get(rangeCsvRoute, "/clinic/admin/attendance/csv?from=2026-11-15&to=2026-11-16", T.student)).status).toBe(403);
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

describe("Start any time on the day", () => {
  it("Start 2 hours early: the code shows, a scan 90 minutes early is on time, after the start plus the grace is late", async () => {
    at(ist("06:00"));
    const s = await track("start");
    expect(s.status).toBe(200);
    expect(s.data.tracking).toMatchObject({ state: "tracking", line: "Tracking since 6 am" });
    expect((await get(codeRoute, `/clinic/admin/sessions/${CLASS}/code`, T.admin, CLASS)).status).toBe(200);
    at(ist("06:30"));
    const early = await scanIn(T.student);
    expect(early.status).toBe(200);
    expect(early.data.late).toBe(false);
    at(ist("08:10"));
    expect((await scanIn(T.peer)).data.late).toBe(false);
    at(ist("08:11"));
    expect((await scanIn(T.third)).data.late).toBe(true);
    const l = await live();
    expect(l.data.tracking.onTimeUntil).toBe(new Date(ist("08:10")).toISOString());
    expect(row(l, STUDENT_ID)).toMatchObject({ late: false });
    expect(row(l, THIRD)).toMatchObject({ late: true });
  });

  it("Start is refused before the session's day", async () => {
    G.db.tables.clinic_sessions!.push(session("5e5e5e5e-0000-4000-8000-000000000009", "2026-11-17", "Tomorrow", TRACK));
    const r = await track("start", T.admin, "5e5e5e5e-0000-4000-8000-000000000009");
    expect(r.status).toBe(409);
  });
});

describe("End session", () => {
  const ENDCOLS = { tracking_ended_at: null, tracking_ended_by: null };
  const withEnd = () => Object.assign(G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)!, ENDCOLS);
  const att = (u: string) => G.db.tables.clinic_attendance!.find((a) => a.user_id === u)!;
  const bulk = (body: unknown) => post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, body, CLASS);

  it("signs out everyone still in at that moment, refuses scans, and Reopen clears only End's sign-outs", async () => {
    withEnd();
    at(ist("08:00"));
    await track("start");
    at(ist("08:05"));
    await scanIn(T.student);
    at(ist("08:06"));
    await scanIn(T.peer);
    at(ist("08:30"));
    const out = await post(identifyRoute, "/clinic/scan/identify", T.student, { token: qr(CLASS) });
    await post(confirmRoute, "/clinic/scan/confirm", T.student, { ticket: out.data.ticket, direction: "out", attemptId: "attempt-stud-out" });
    expect((await live()).data.tracking).toMatchObject({ canEnd: true, canReopen: false, endedAt: null });

    // View Admin cannot end.
    expect((await track("end", T.view)).status).toBe(403);

    at(ist("09:00") + 42_500);
    const e = await track("end");
    expect(e.status).toBe(200);
    const endIso = new Date(ist("09:00") + 42_500).toISOString(); // the exact moment
    expect(e.data.tracking).toMatchObject({ state: "ended", line: "Ended at 9 am", canEnd: false, canReopen: true, canStart: false });
    expect(Date.parse(e.data.tracking.endedAt)).toBe(ist("09:00") + 42_500);
    expect(att(PEER)).toMatchObject({ out_at: endIso, out_method: "manual", marked_by: ADMIN_ID });
    expect(att(STUDENT_ID)).toMatchObject({ out_at: new Date(ist("08:30")).toISOString(), out_method: "qr" });
    expect(G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)).toMatchObject({ tracking_ended_by: ADMIN_ID, tracking_stopped_at: endIso });

    // Scanning is refused with a plain message; the code is not shown.
    at(ist("09:05"));
    const r = await scanIn(T.third);
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe(ENDED_MESSAGE);
    const code = await get(codeRoute, `/clinic/admin/sessions/${CLASS}/code`, T.admin, CLASS);
    expect(code.error!.message).toBe(ENDED_CODE_MESSAGE);
    expect((await track("start")).status).toBe(409);
    // A second End changes nothing.
    expect((await track("end")).data.tracking.endedAt).toBe(e.data.tracking.endedAt);

    // A hand-made check-in and check-out after End stay through Reopen.
    await bulk({ userIds: [THIRD], action: "in", at: new Date(ist("08:20")).toISOString(), note: "Phone dead" });
    await bulk({ userIds: [THIRD], action: "out", at: new Date(ist("09:01")).toISOString() });

    at(ist("09:30"));
    expect((await track("reopen", T.view)).status).toBe(403);
    const re = await track("reopen");
    expect(re.status).toBe(200);
    expect(re.data.tracking).toMatchObject({ state: "tracking", endedAt: null, canEnd: true, canReopen: false });
    expect(att(PEER)).toMatchObject({ in_at: new Date(ist("08:06")).toISOString(), out_at: null, out_method: null });
    expect(att(THIRD)).toMatchObject({ out_at: new Date(ist("09:01")).toISOString(), out_method: "manual" });
    expect(att(STUDENT_ID)).toMatchObject({ out_method: "qr" });
    expect(G.db.tables.clinic_attendance).toHaveLength(3);
    // Scanning works again.
    const again = await post(identifyRoute, "/clinic/scan/identify", T.peer, { token: qr(CLASS) });
    expect(again.data.out).toMatchObject({ allowed: true });
  });

  it("a code scanned just before End does not mark after it", async () => {
    withEnd();
    at(ist("08:00"));
    await track("start");
    at(ist("08:40"));
    const i = await post(identifyRoute, "/clinic/scan/identify", T.peer, { token: qr(CLASS) });
    expect(i.status).toBe(200);
    await track("end");
    at(ist("08:40") + 20_000);
    const c = await post(confirmRoute, "/clinic/scan/confirm", T.peer, { ticket: i.data.ticket, direction: "in", attemptId: "attempt-peer-in" });
    expect(c.status).toBe(409);
    expect(c.error!.message).toBe(ENDED_MESSAGE);
  });

  it("Reopen only on the session's own day; End needs Start first", async () => {
    withEnd();
    at(ist("08:00"));
    expect((await track("end")).status).toBe(409);
    await track("start");
    await track("end");
    at(ist("08:00") + 24 * 3600_000);
    const r = await track("reopen");
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe("You can reopen a session only on its own day.");
  });

  it("Reopen after the close is refused, changes nothing, and the button is gone", async () => {
    withEnd();
    at(ist("08:00"));
    await track("start");
    at(ist("08:05"));
    await scanIn(T.peer);
    at(ist("09:00"));
    await track("end");
    const before = JSON.stringify(G.db.tables.clinic_attendance);
    const sessionBefore = JSON.stringify(G.db.tables.clinic_sessions!.find((x) => x.id === CLASS));
    at(ist("11:01")); // the close is an hour after the 10:00 end
    expect((await live()).data.tracking).toMatchObject({ state: "closed", line: "Ended at 9 am", canReopen: false, canEnd: false });
    const r = await track("reopen");
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe("This session is over. Mark students by hand instead.");
    expect(JSON.stringify(G.db.tables.clinic_attendance)).toBe(before);
    expect(JSON.stringify(G.db.tables.clinic_sessions!.find((x) => x.id === CLASS))).toBe(sessionBefore);
    expect(att(PEER)).toMatchObject({ out_at: new Date(ist("09:00")).toISOString(), out_method: "manual" });
  });

  it("a student's own scan out landing at the same moment as End is never overwritten", async () => {
    withEnd();
    at(ist("08:00"));
    await track("start");
    at(ist("08:05"));
    await scanIn(T.student);
    at(ist("09:00"));
    // The student's scan out lands after End read the list and before End writes its sign-out.
    const from = G.db.from.bind(G.db);
    let raced = false;
    G.db.from = ((table: string) => {
      const q = from(table);
      if (table !== "clinic_attendance") return q;
      const update = q.update.bind(q);
      q.update = ((p: Record<string, unknown>) => {
        if (!raced && p.out_method === "manual") {
          raced = true;
          Object.assign(att(STUDENT_ID), { out_at: new Date(ist("08:59")).toISOString(), out_method: "qr" });
        }
        return update(p);
      }) as typeof q.update;
      return q;
    }) as typeof G.db.from;
    try {
      expect((await track("end")).status).toBe(200);
    } finally {
      G.db.from = from;
    }
    expect(raced).toBe(true);
    expect(att(STUDENT_ID)).toMatchObject({ out_at: new Date(ist("08:59")).toISOString(), out_method: "qr" });
  });

  it("End keeps the exact moment: a scan in the same second is signed out, and End right after Start is never before it", async () => {
    withEnd();
    at(ist("08:00") + 700);
    await track("start");
    at(ist("08:00") + 900);
    const quick = await track("end");
    expect(quick.status).toBe(200);
    const row1 = G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)!;
    expect(Date.parse(row1.tracking_ended_at as string)).toBeGreaterThanOrEqual(Date.parse(row1.tracking_started_at as string));
    expect(Date.parse(row1.tracking_stopped_at as string)).toBeGreaterThanOrEqual(Date.parse(row1.tracking_started_at as string));
    at(ist("08:01"));
    await track("reopen");

    at(ist("09:00") + 400);
    await scanIn(T.peer);
    at(ist("09:00") + 900);
    const e = await track("end");
    expect(e.data.tracking.endedAt).toBe(new Date(ist("09:00") + 900).toISOString());
    expect(att(PEER)).toMatchObject({ in_at: new Date(ist("09:00") + 400).toISOString(), out_at: new Date(ist("09:00") + 900).toISOString(), out_method: "manual" });
    at(ist("09:10"));
    await track("reopen");
    expect(att(PEER)).toMatchObject({ out_at: null });
  });

  it("before the End database step: End still stops check-in and signs everyone out; Reopen waits", async () => {
    at(ist("08:00"));
    await track("start");
    at(ist("08:05"));
    await scanIn(T.peer);
    at(ist("09:00"));
    const e = await track("end");
    expect(e.status).toBe(200);
    expect(e.data.tracking).toMatchObject({ state: "stopped", canReopen: false });
    expect(att(PEER)).toMatchObject({ out_at: new Date(ist("09:00")).toISOString(), out_method: "manual" });
    expect((await track("reopen")).status).toBe(409);
  });
});

describe("students are told when check-in stops or the session ends (round 15)", () => {
  const mine = async (t: string) => (await get(todayRoute, "/clinic/today", t)).data.sessions.find((x: { id: string }) => x.id === CLASS) as { checkIn?: { state: string; line: string } };
  it("stopped: a line for who is in and who is not; resumed: nothing; ended: the end time; same on the attendance answer", async () => {
    const s = G.db.tables.clinic_sessions!.find((x) => x.id === CLASS)!;
    Object.assign(s, { tracking_ended_at: null, tracking_ended_by: null });
    at(ist("08:30"));
    await track("start");
    expect((await mine(T.student)).checkIn).toBeUndefined();
    at(ist("08:35"));
    await scanIn(T.student);
    at(ist("09:00"));
    await track("stop");
    expect((await mine(T.peer)).checkIn).toMatchObject({ state: "stopped", line: "Check-in closed at 9 am. If you are here, tell the admin." });
    expect((await mine(T.student)).checkIn!.line).toBe("Check-in closed at 9 am. You can still scan OUT.");
    const att = await get(myAttendance, "/clinic/attendance", T.peer);
    expect(JSON.stringify(att.data)).toContain("Check-in closed at 9 am.");
    await track("resume");
    expect((await mine(T.peer)).checkIn).toBeUndefined();
    at(ist("09:20"));
    expect((await track("end")).status).toBe(200);
    expect((await mine(T.peer)).checkIn).toMatchObject({ state: "ended", line: "The admin ended this session at 9:20 am." });
    for (const t of [T.peer, T.student]) expect((await mine(t)).checkIn!.line).not.toMatch(/[–—]/);
    // A session before the database step never has it.
    expect(((await get(todayRoute, "/clinic/today", T.peer)).data.sessions.find((x: { id: string }) => x.id === OLD) as { checkIn?: unknown }).checkIn).toBeUndefined();
  });
});

describe("OPD: marked by the admin, never scanned (23 Dec 2026)", () => {
  const OPD = "5e5e5e5e-0000-4000-8000-000000000009";
  const bulk = (userIds: string[], action: string, t = T.admin) => post(bulkRoute, `/clinic/admin/sessions/${OPD}/attendance/bulk`, t, { userIds, action }, OPD);
  const rows = () => G.db.tables.clinic_attendance!.filter((a) => a.session_id === OPD);
  beforeEach(() => {
    G.db.tables.clinic_sessions!.push(session(OPD, "2026-11-16", "OPD Morning", { ...TRACK, kind: "opd_morning", compulsory: false }));
    G.db.tables.clinic_attendance_removed = [];
    G.db.tables.clinic_opd_assignments = [STUDENT_ID, PEER].map((u, i) => ({ id: `0a0a0a0a-0000-4000-8000-00000000000${i}`, cohort_id: COHORT, user_id: u, date: "2026-11-16", batch: "morning", state: "published", source: "new" }));
  });

  it("the list is there without Start; Start and the code are refused; the student is never told it is open", async () => {
    const l = await live(OPD);
    expect(l.data.rows.map((r: { userId: string }) => r.userId).sort()).toEqual([STUDENT_ID, PEER].sort());
    expect(l.data.tracking).toMatchObject({ canStart: false, line: "Marked by the admin" });
    expect((await track("start", T.admin, OPD)).status).toBe(409);
    expect((await get(codeRoute, `/clinic/admin/sessions/${OPD}/code`, T.admin, OPD)).status).toBe(409);
    const t = await get(todayRoute, "/clinic/today", T.student);
    expect(t.data.sessions.find((s: { id: string }) => s.id === OPD).open).toBe(false);
  });

  it("Everyone came in one press: present for the planned time, on time, nobody late; only assigned students", async () => {
    at(ist("09:30"));
    const r = await bulk([STUDENT_ID, PEER, THIRD], "present");
    expect(r.data).toMatchObject({ changed: 2, skipped: 1 });
    expect(row({ data: r.data.live }, PEER)).toMatchObject({ status: "present", late: false, manual: true });
    expect(rows()).toHaveLength(2);
    expect(rows().every((a) => a.marked_by === ADMIN_ID)).toBe(true);
    expect((await bulk([STUDENT_ID], "present", T.view)).status).toBe(403);
  });

  const undo = (undoId: string, t = T.admin) => post(bulkRoute, `/clinic/admin/sessions/${OPD}/attendance/bulk`, t, { action: "undo", undoId }, OPD);
  const mine = (u: string) => rows().find((a) => a.user_id === u);

  it("Undo puts back the exact row an action replaced: times, how, note, who and on time", async () => {
    // A mark with its own times and note, made late by another admin.
    const was = { id: "aaaa0000-0000-4000-8000-000000000001", session_id: OPD, user_id: STUDENT_ID, in_at: "2026-11-16T03:07:00.000Z", out_at: "2026-11-16T04:11:00.000Z", in_method: "manual", out_method: "manual", note: "Came late, bus", marked_by: VIEW_ID, updated_at: "2026-11-16T04:12:00.000Z", on_time: false, on_time_by: null, on_time_at: null };
    G.db.tables.clinic_attendance!.push({ ...was });
    at(ist("09:50"));
    const a = await bulk([STUDENT_ID], "absent");
    expect(row({ data: a.data.live }, STUDENT_ID)).toMatchObject({ inAt: null, markedAbsent: true });
    expect(G.db.tables.clinic_attendance_removed![0]).toMatchObject({ user_id: STUDENT_ID, in_at: was.in_at, marked_by: VIEW_ID });
    at(ist("09:51"));
    expect((await undo(a.data.undoId)).data).toMatchObject({ changed: 1 });
    expect(mine(STUDENT_ID)).toMatchObject(was);
    // The same Undo again does nothing.
    expect((await undo(a.data.undoId)).data).toMatchObject({ changed: 0 });
    expect(mine(STUDENT_ID)).toMatchObject(was);
  });

  it("Undo of Everyone came touches only what that press changed, never a mark made or changed since", async () => {
    G.db.tables.clinic_opd_assignments!.push({ id: "0a0a0a0a-0000-4000-8000-000000000007", cohort_id: COHORT, user_id: THIRD, date: "2026-11-16", batch: "morning", state: "published", source: "new" });
    // Already present, by another admin, before the press (the screen is old and sends all three).
    const other = { id: "aaaa0000-0000-4000-8000-000000000002", session_id: OPD, user_id: THIRD, in_at: "2026-11-16T02:30:00.000Z", out_at: "2026-11-16T04:30:00.000Z", in_method: "manual", out_method: "manual", note: null, marked_by: VIEW_ID, updated_at: "2026-11-16T03:00:00.000Z", on_time: true };
    G.db.tables.clinic_attendance!.push({ ...other });
    at(ist("09:30"));
    const all = await bulk([STUDENT_ID, PEER, THIRD], "present");
    expect(all.data.changed).toBe(2);
    // Another admin corrects one of them afterwards.
    Object.assign(mine(PEER)!, { note: "Left early", marked_by: VIEW_ID, updated_at: "2026-11-16T04:01:00.000Z" });
    at(ist("09:32"));
    expect((await undo(all.data.undoId)).data).toMatchObject({ changed: 1 });
    expect(mine(STUDENT_ID)).toBeUndefined();
    expect(mine(PEER)).toMatchObject({ note: "Left early", in_at: expect.any(String) });
    expect(mine(THIRD)).toMatchObject(other);
    expect((await undo(all.data.undoId, T.view)).status).toBe(403);
  });

  it("clearing one student the old way (installed app) keeps a copy first, and clears nothing when the copy fails", async () => {
    await bulk([STUDENT_ID], "present");
    const was = { ...mine(STUDENT_ID)! };
    const clear = () => post(manualRoute, `/clinic/admin/sessions/${OPD}/attendance`, T.admin, { userId: STUDENT_ID, direction: "clear" }, OPD);
    const from = G.db.from.bind(G.db);
    const spy = vi.spyOn(G.db, "from").mockImplementation(((t: string) => (t === "clinic_attendance_removed" ? { insert: async () => ({ data: null, error: { code: "XX000", message: "down" } }) } : from(t))) as never);
    expect((await clear()).status).toBe(500);
    spy.mockRestore();
    expect(mine(STUDENT_ID)).toEqual(was);
    expect((await clear()).status).toBe(200);
    expect(mine(STUDENT_ID)).toBeUndefined();
    expect(G.db.tables.clinic_attendance_removed!.at(-1)).toMatchObject({ user_id: STUDENT_ID, in_at: was.in_at, why: "OPD mark taken back" });
  });

  it("when the old mark cannot be kept, nothing is replaced and the admin is told", async () => {
    const first = await bulk([STUDENT_ID], "present");
    const before = { ...mine(STUDENT_ID)! };
    const from = G.db.from.bind(G.db);
    const spy = vi.spyOn(G.db, "from").mockImplementation(((t: string) => (t === "clinic_attendance_removed" ? { insert: async () => ({ data: null, error: { code: "XX000", message: "down" } }) } : from(t))) as never);
    at(NOW + 60_000);
    const r = await bulk([STUDENT_ID], "absent");
    spy.mockRestore();
    expect(r.status).toBe(500);
    expect(r.error!.message).toContain("nothing was changed");
    expect(mine(STUDENT_ID)).toEqual(before);
    expect(first.data.undoId).toBeTruthy();
  });

  it("approved leave and days off are skipped and reported; one student can be marked anyway on purpose", async () => {
    G.db.tables.clinic_leave_requests!.push({ id: "le", user_id: STUDENT_ID, cohort_id: COHORT, kind: "leave", session_ids: [OPD], leave_at: null, reason: null, status: "approved", over_limit: false, assignment_id: null, decided_by: ADMIN_ID, decided_at: null, decision_note: null, created_at: "2026-11-10T00:00:00Z" });
    G.db.tables.clinic_opd_away_ranges = [{ id: "ra", cohort_id: COHORT, user_id: PEER, from_date: "2026-11-15", to_date: "2026-11-17", status: "approved" }];
    const r = await bulk([STUDENT_ID, PEER], "present");
    expect(r.data).toMatchObject({ changed: 0, skipped: 2 });
    expect([...r.data.onLeave].sort()).toEqual([STUDENT_ID, PEER].sort());
    expect(r.data.undoId).toBeUndefined();
    expect(rows()).toHaveLength(0);
    const over = (ids: string[]) => post(bulkRoute, `/clinic/admin/sessions/${OPD}/attendance/bulk`, T.admin, { userIds: ids, action: "present", overrideLeave: true }, OPD);
    expect((await over([STUDENT_ID, PEER])).status).toBe(400);
    expect((await over([STUDENT_ID])).data).toMatchObject({ changed: 1, onLeave: [] });
    expect(rows()).toHaveLength(1);
  });

  it("Scan is offered for a class of a second cohort, and hidden on a day with OPD only", async () => {
    G.db.tables.clinic_sessions = G.db.tables.clinic_sessions!.filter((s) => s.id === OPD);
    expect((await get(todayRoute, "/clinic/today", T.student)).data.scan).toBe(false);
    const second = "c0c0c0c0-0000-4000-8000-000000000002";
    G.db.tables.cohort_members!.push({ cohort_id: second, user_id: STUDENT_ID, added_at: "2026-01-01T00:00:00Z" });
    expect((await get(todayRoute, "/clinic/today", T.student)).data.scan).toBe(false);
    G.db.tables.clinic_sessions!.push(session("5e5e5e5e-0000-4000-8000-00000000000a", "2026-11-16", "Seminar", { cohort_ids: [second], compulsory: false }));
    expect((await get(todayRoute, "/clinic/today", T.student)).data.scan).toBe(true);
    // Their own cohort's classes stay out of the other student's day.
    expect((await get(todayRoute, "/clinic/today", T.peer)).data.scan).toBe(false);
  });

  it("not before its day, and Absent never on a class", async () => {
    at(NOW - 24 * 3600_000);
    expect((await bulk([STUDENT_ID], "present")).status).toBe(409);
    at(NOW);
    expect((await post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, { userIds: [STUDENT_ID], action: "absent" }, CLASS)).status).toBe(400);
  });

  it("Mark present on a class: the planned times where they are missing; a scanned time stays; Undo is exact", async () => {
    const mark = (body: Record<string, unknown>) => post(bulkRoute, `/clinic/admin/sessions/${CLASS}/attendance/bulk`, T.admin, body, CLASS);
    G.db.tables.clinic_attendance = [{ id: "scan", session_id: CLASS, user_id: PEER, in_at: new Date(ist("08:20")).toISOString(), in_method: "qr", out_at: null, out_method: null, note: null, marked_by: null }];
    at(ist("11:00"));
    const r = await mark({ userIds: [STUDENT_ID, PEER], action: "present" });
    expect(r.data).toMatchObject({ changed: 2, made: [STUDENT_ID] });
    expect(row({ data: r.data.live }, STUDENT_ID)).toMatchObject({ inAt: new Date(ist("08:00")).toISOString(), outAt: new Date(ist("10:00")).toISOString(), status: "present" });
    expect(row({ data: r.data.live }, PEER)).toMatchObject({ inAt: new Date(ist("08:20")).toISOString(), outAt: new Date(ist("10:00")).toISOString() });
    // Again: nothing left to fill.
    expect((await mark({ userIds: [STUDENT_ID, PEER], action: "present" })).data).toMatchObject({ changed: 0, skipped: 2 });
    // Undo: the mark it made goes; the scanned student only loses the check-out it added.
    await mark({ userIds: [STUDENT_ID], action: "clear" });
    const u = await mark({ userIds: [PEER], action: "clear_out" });
    expect(row({ data: u.data.live }, STUDENT_ID)).toMatchObject({ inAt: null });
    expect(row({ data: u.data.live }, PEER)).toMatchObject({ inAt: new Date(ist("08:20")).toISOString(), outAt: null });
    // The admin may type the times.
    const typed = await mark({ userIds: [THIRD], action: "present", at: new Date(ist("08:30")).toISOString(), outAt: new Date(ist("09:30")).toISOString() });
    expect(row({ data: typed.data.live }, THIRD)).toMatchObject({ inAt: new Date(ist("08:30")).toISOString(), outAt: new Date(ist("09:30")).toISOString() });
    expect((await mark({ userIds: [THIRD], action: "present", at: new Date(ist("09:30")).toISOString(), outAt: new Date(ist("08:30")).toISOString() })).status).toBe(400);
  });

  it("students off the OPD list: no cases asked, and never waiting for a team", async () => {
    G.db.tables.clinic_opd_students = [STUDENT_ID, PEER, THIRD].map((u) => ({ cohort_id: COHORT, user_id: u, on_list: u !== THIRD, status: "active", shift: "morning" }));
    G.db.tables.clinic_opd_prefs = [STUDENT_ID, PEER, THIRD].map((u) => ({ user_id: u, cohort_id: COHORT, batch: "morning" }));
    G.db.tables.clinic_case_quotas = [STUDENT_ID, PEER, THIRD].map((u) => ({ user_id: u, cohort_id: COHORT, base: 8 }));
    G.db.tables.clinic_teams = [];
    G.db.tables.clinic_team_members = [];
    G.db.tables.clinic_day_requests = [];
    const tr = (await get(trackersRoute, `/clinic/admin/trackers?cohort=${COHORT}`, T.admin)).data.rows as { userId: string; opd?: boolean; cases: { total: number } }[];
    expect(tr.find((r) => r.userId === THIRD)).toMatchObject({ opd: false, cases: { total: 0 } });
    expect(tr.find((r) => r.userId === PEER)!.opd).toBeUndefined();
    expect(tr.find((r) => r.userId === PEER)!.cases.total).toBe(8);
    const v = (await get(teamsRoute, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.admin)).data as { students: { userId: string }[]; notDoing: { userId: string }[]; waiting: { batch: string; count: number }[] };
    expect(v.students.map((s) => s.userId)).not.toContain(THIRD);
    expect(v.notDoing.map((s) => s.userId)).toEqual([THIRD]);
    expect(v.waiting.find((w) => w.batch === "morning")!.count).toBe(2);
  });
});

describe("leaving with one tap, through the routes", () => {
  it("scan in, leave with a reason, the admin sees it beside the marks and decides", async () => {
    await track("start");
    expect((await scanIn(T.student)).status).toBe(200);
    at(ist("09:00"));
    expect((await get(leaveInfoRoute, `/clinic/sessions/${CLASS}/leave`, T.student, CLASS)).data).toMatchObject({ ready: true, canLeave: true, reasonNeeded: true });
    const no = await post(leaveRoute, `/clinic/sessions/${CLASS}/leave`, T.student, { attemptId: "leave-0001" }, CLASS);
    expect(no).toMatchObject({ status: 400, error: { details: { reason: "reason_needed" } } });
    expect((await post(leaveRoute, `/clinic/sessions/${CLASS}/leave`, T.student, { attemptId: "leave-0001", reason: "Travel" }, CLASS)).data).toMatchObject({ early: true });
    // Someone who never scanned in gets nothing from it.
    expect((await post(leaveRoute, `/clinic/sessions/${CLASS}/leave`, T.peer, { attemptId: "leave-0002" }, CLASS)).status).toBe(409);
    // Pressed by mistake: taken back, and left again for real. He hears of it when the 5 minutes are over.
    expect((await post(leaveUndoRoute, `/clinic/sessions/${CLASS}/leave/undo`, T.peer, {}, CLASS)).status).toBe(409);
    expect((await post(leaveUndoRoute, `/clinic/sessions/${CLASS}/leave/undo`, T.student, {}, CLASS)).data).toMatchObject({ outAt: null });
    expect((await post(leaveRoute, `/clinic/sessions/${CLASS}/leave`, T.student, { attemptId: "leave-0003", reason: "Travel" }, CLASS)).data).toMatchObject({ early: true });
    expect((await live()).data.life).toMatchObject({ people: {} });
    at(ist("09:05"));
    expect((await live()).data.life).toMatchObject({ dayReady: true, people: { [STUDENT_ID]: { leaving: { reason: "Travel", decision: null } } } });
    const body = { userId: STUDENT_ID, decision: "left_early" };
    for (const t of [T.student, T.view]) expect((await post(leavingRoute, `/clinic/admin/sessions/${CLASS}/leaving`, t, body, CLASS)).status).toBe(403);
    expect((await post(leavingRoute, `/clinic/admin/sessions/${CLASS}/leaving`, T.admin, body, CLASS)).data.leaving.decision).toBe("left_early");
  });

  it("the OPD day and the switch: students and view admins cannot use the admin's side", async () => {
    expect((await get(dayRoute, "/clinic/opd/day", T.student)).data).toEqual({ v: 1, ready: true, today: "2026-11-16", day: null });
    expect((await post(dayTapRoute, "/clinic/opd/day", T.student, { action: "reached", date: "2026-11-16", clientId: "tap-00001" })).status).toBe(409);
    expect((await post(dayTapRoute, "/clinic/opd/day", T.student, { action: "present", date: "2026-11-16", clientId: "tap-00001" })).status).toBe(400);
    expect((await post(leftWhenRoute, "/clinic/opd/day/left-when", T.student, { date: "2026-11-16", clientId: "tap-00002", notThere: true })).status).toBe(409);
    const undo = { cohortId: COHORT, userId: STUDENT_ID, date: "2026-11-16", what: "reached" };
    for (const t of [T.student, T.view]) {
      expect((await post(dayUndoRoute, "/clinic/admin/opd/day/undo", t, undo)).status).toBe(403);
      expect((await post(papersFirstRoute, "/clinic/admin/opd/papers-first", t, { cohortId: COHORT, on: true })).status).toBe(403);
    }
    expect((await post(dayUndoRoute, "/clinic/admin/opd/day/undo", T.admin, undo)).status).toBe(200);
    expect((await get(papersFirstRead, `/clinic/admin/opd/papers-first?cohort=${COHORT}`, T.view)).data).toMatchObject({ on: false });
  });
});
