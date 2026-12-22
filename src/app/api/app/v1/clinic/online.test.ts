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
import { GET as myOnline, POST as askOnline } from "./online/route";
import { DELETE as withdraw } from "./online/[id]/route";
import { GET as queue } from "./admin/online/route";
import { POST as decide } from "./admin/online/decide/route";
import { GET as assignOptions, POST as assign } from "./admin/online/assign/route";
import { POST as undo } from "./admin/online/undo/route";
import { GET as myAttendance } from "./attendance/route";
import { GET as today } from "./today/route";
import { GET as live, POST as handMark } from "./admin/sessions/[id]/attendance/route";
import { POST as bulkMark } from "./admin/sessions/[id]/attendance/bulk/route";
import { GET as trackers } from "./admin/trackers/route";

/**
 * Online attendance for in-person classes, end to end through the app routes:
 * asked before the class starts, one request per class, approve gives full present marked
 * online, a scan in person wins over a held mark, assign by weekdays, exact
 * Undo, who may do what, and everything quiet before the database step.
 */

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const PEER = "44444444-4444-4444-8444-444444444444";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const OPD = "5e5e5e5e-0000-4000-8000-000000000001"; // today 08:00 to 10:00 (OPD: never online)
const CLASS = "5e5e5e5e-0000-4000-8000-000000000002"; // today (Mon 16 Nov) 10:30 to 13:00
const TUE1 = "5e5e5e5e-0000-4000-8000-000000000003"; // Tue 17 Nov 10:00 to 13:00
const OLD = "5e5e5e5e-0000-4000-8000-000000000004"; // Fri 13 Nov, over
const SAT = "5e5e5e5e-0000-4000-8000-000000000005"; // Sat 14 Nov 10:00 to 12:00
const TUE2 = "5e5e5e5e-0000-4000-8000-000000000006"; // Tue 24 Nov
const TUE3 = "5e5e5e5e-0000-4000-8000-000000000007"; // Tue 1 Dec
const WED = "5e5e5e5e-0000-4000-8000-000000000008"; // Wed 18 Nov
const ONLINE_CLASS = "5e5e5e5e-0000-4000-8000-000000000009"; // Tue 17 Nov, already online

/** Monday 16 Nov 2026, 08:05 in India. */
const NOW = Date.parse("2026-11-16T02:35:00Z");
const token = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 40 * 86400 })).toString("base64url")}.sig`;
let T: { student: string; admin: string; view: string; peer: string };

const session = (id: string, date: string, start: string, end: string, kind: string, title: string) => ({
  id, cohort_ids: [COHORT], slot_id: null, date, start_time: start, end_time: end, kind, title,
  place: "Clinic", online_link: null, compulsory: !kind.startsWith("opd"), status: "scheduled", origin: "one_off", note: null, moved_from: null,
});

const ONLINE_TABLES = ["clinic_online_requests", "clinic_online_marks", "clinic_online_batches"];

function seed(missing: string[] = []) {
  resetGuard(
    {
      profiles: [
        profileRow(),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
        profileRow({ id: PEER, email: "peer@example.com", name: "Peer Two", roll_number: "R2" }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID, PEER].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      cohort_members: [
        { cohort_id: COHORT, user_id: STUDENT_ID, added_at: "2026-11-01T00:00:00Z" },
        { cohort_id: COHORT, user_id: PEER, added_at: "2026-11-01T00:00:00Z" },
      ],
      clinic_sessions: [
        session(OPD, "2026-11-16", "08:00:00", "10:00:00", "opd_morning", "OPD"),
        session(CLASS, "2026-11-16", "10:30:00", "13:00:00", "class", "Psychopathology"),
        session(TUE1, "2026-11-17", "10:00:00", "13:00:00", "class", "Assessment"),
        session(OLD, "2026-11-13", "10:30:00", "13:00:00", "class", "Ethics"),
        session(SAT, "2026-11-14", "10:00:00", "12:00:00", "class", "Therapy skills"),
        session(TUE2, "2026-11-24", "10:00:00", "13:00:00", "class", "Assessment"),
        session(TUE3, "2026-12-01", "10:00:00", "13:00:00", "class", "Assessment"),
        session(WED, "2026-11-18", "10:00:00", "13:00:00", "class", "Case review"),
        session(ONLINE_CLASS, "2026-11-17", "18:00:00", "19:00:00", "online_class", "Online talk"),
      ],
      clinic_timetable_slots: [],
      clinic_day_notes: [],
      clinic_session_secrets: [],
      clinic_attendance: [],
      clinic_leave_allowances: [],
      clinic_leave_allowance_log: [],
      clinic_leave_requests: [],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
      clinic_opd_prefs: [],
      clinic_case_quotas: [],
      clinic_case_extras: [],
      clinic_opd_assignments: [],
      clinic_case_logs: [],
      ...Object.fromEntries(ONLINE_TABLES.filter((t) => !missing.includes(t)).map((t) => [t, []])),
      notifications: [],
    },
    missing,
  );
  G.db.unique = { clinic_attendance: [["session_id", "user_id"]], clinic_online_marks: [["session_id", "user_id"]] };
  T = { student: token("s"), admin: token("a"), view: token("v"), peer: token("p") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
  G.users[T.peer] = { id: PEER, email: "peer@example.com" };
}

const at = (ms: number) => vi.setSystemTime(ms);
const get = (fn: (r: Request, c: never) => Promise<Response>, path: string, tok: string, p?: Record<string, string>) => fn(appReq(path, { token: tok }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: (r: Request, c: never) => Promise<Response>, path: string, tok: string, body: unknown, method = "POST", p?: Record<string, string>) =>
  fn(appReq(path, { token: tok, body, method }), (p ? params(p) : noParams) as never).then(read);
const rows = (t: string) => G.db.tables[t] ?? [];
/** Asks on Friday evening, before Saturday's class (online is asked for beforehand), then the clock goes back to Monday. */
async function askEarlier(body: unknown) {
  at(Date.parse("2026-11-13T12:00:00Z"));
  const r = await send(askOnline, "/clinic/online", T.student, body);
  at(NOW);
  return r;
}
type Row = Record<string, unknown>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  at(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("online attendance: the student asks", () => {
  it("lists in-person classes that have not started, never OPD, online classes or ones already on", async () => {
    const r = await get(myOnline, "/clinic/online", T.student);
    expect(r.status).toBe(200);
    expect(r.data.ready).toBe(true);
    const ids = r.data.choices.map((c: { id: string }) => c.id);
    expect(ids).toEqual(expect.arrayContaining([CLASS, TUE1, WED]));
    for (const no of [SAT, OLD, OPD, ONLINE_CLASS]) expect(ids).not.toContain(no);
    expect(r.data.choices.find((c: { id: string }) => c.id === CLASS)).toMatchObject({ past: false, askUntil: "2026-11-16T05:00:00.000Z" });
  });

  it("asked beforehand: today's class can be asked until it starts, not after", async () => {
    const over = await send(askOnline, "/clinic/online", T.student, { sessionIds: [SAT] });
    expect(over.status).toBe(400);
    expect(over.error?.message).toMatch(/Ask for online attendance before the class starts/);
    at(Date.parse("2026-11-16T05:01:00Z")); // 10:31 am
    expect((await send(askOnline, "/clinic/online", T.student, { sessionIds: [CLASS] })).status).toBe(400);
    at(Date.parse("2026-11-16T04:59:00Z")); // 10:29 am
    expect((await send(askOnline, "/clinic/online", T.student, { sessionIds: [CLASS] })).status).toBe(200);
  });

  it("one request per class: the same send again answers the stored ones; a new send overlapping is refused", async () => {
    const a = await askEarlier({ sessionIds: [SAT, TUE1], reason: "College exam" });
    expect(a.status).toBe(200);
    expect(a.data.requests.map((x: { status: string }) => x.status)).toEqual(["pending", "pending"]);
    const again = await askEarlier({ sessionIds: [SAT, TUE1], reason: "College exam" });
    expect(again.status).toBe(200);
    expect(again.data.requests.map((x: { id: string }) => x.id).sort()).toEqual(a.data.requests.map((x: { id: string }) => x.id).sort());
    expect(rows("clinic_online_requests")).toHaveLength(2);
    const overlap = await send(askOnline, "/clinic/online", T.student, { sessionIds: [WED, TUE1] });
    expect(overlap.status).toBe(400);
    expect(overlap.error?.message).toMatch(/already asked/);
    expect(rows("clinic_online_requests")).toHaveLength(2);
    // Asked classes leave the list.
    const mine = await get(myOnline, "/clinic/online", T.student);
    expect(mine.data.choices.map((c: { id: string }) => c.id)).not.toContain(TUE1);
  });

  it("withdraw while waiting; a decided request cannot be withdrawn", async () => {
    const a = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1, WED] });
    const [r1, r2] = a.data.requests as { id: string }[];
    expect((await send(withdraw, `/clinic/online/${r1!.id}`, T.student, undefined, "DELETE", { id: r1!.id })).status).toBe(200);
    expect(rows("clinic_online_requests").find((r: Row) => r.id === r1!.id)!.status).toBe("withdrawn");
    // Someone else's request: not found.
    expect((await send(withdraw, `/clinic/online/${r2!.id}`, T.peer, undefined, "DELETE", { id: r2!.id })).status).toBe(404);
    await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [r2!.id], decision: "approve" });
    const late = await send(withdraw, `/clinic/online/${r2!.id}`, T.student, undefined, "DELETE", { id: r2!.id });
    expect(late.status).toBe(409);
    // A withdrawn class can be asked again.
    expect((await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] })).status).toBe(200);
  });
});

describe("online attendance: the admin decides", () => {
  it("approving marks present online (full present in the percentage); a future class waits; the student is told", async () => {
    const a = await askEarlier({ sessionIds: [SAT, TUE1] });
    const ids = a.data.requests.map((x: { id: string }) => x.id);
    const d = await send(decide, "/clinic/admin/online/decide", T.admin, { ids, decision: "approve" });
    expect(d.status).toBe(200);
    expect(d.data).toMatchObject({ changed: 2, skipped: 0 });
    expect(d.data.batchId).toBeTruthy();
    // Saturday's class is over: written now, in at the start and out at the end, online.
    const att = rows("clinic_attendance");
    expect(att).toHaveLength(1);
    expect(att[0]).toMatchObject({ session_id: SAT, user_id: STUDENT_ID, mode: "online", in_at: "2026-11-14T04:30:00.000Z", out_at: "2026-11-14T06:30:00.000Z" });
    // Tuesday's waits.
    expect(rows("clinic_online_marks").find((m: Row) => m.session_id === TUE1)!.applied_at ?? null).toBeNull();
    const me = await get(myAttendance, "/clinic/attendance", T.student);
    const sat = me.data.sessions.find((s: { id: string }) => s.id === SAT);
    expect(sat.my).toMatchObject({ status: "present", mark: "present", online: true, late: false, minutes: 120 });
    // Online counts as present: Saturday is present; Friday's class (missed, never asked) is the one absence.
    expect(me.data.summary).toMatchObject({ percent: 50, online: 1, countedPresent: 1, counted: 2, absent: 1 });
    expect(rows("notifications").some((n: Row) => n.user_id === STUDENT_ID && n.title === "Online attendance approved")).toBe(true);
  });

  it("a scan in person wins over a held mark", async () => {
    const a = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] });
    await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [a.data.requests[0].id], decision: "approve" });
    // Tuesday: the student came after all and scanned in and out.
    rows("clinic_attendance").push({ id: "scan-1", session_id: TUE1, user_id: STUDENT_ID, in_at: "2026-11-17T04:32:00.000Z", out_at: "2026-11-17T07:30:00.000Z", in_method: "qr", out_method: "qr", note: null, marked_by: null, mode: "in_person" });
    at(Date.parse("2026-11-17T12:00:00Z")); // after scanning closed
    const me = await get(myAttendance, "/clinic/attendance", T.student);
    const tue = me.data.sessions.find((s: { id: string }) => s.id === TUE1);
    expect(tue.my.online).toBeUndefined();
    expect(tue.my.status).toBe("present");
    const att = rows("clinic_attendance").filter((r: Row) => r.session_id === TUE1);
    expect(att).toHaveLength(1);
    expect(att[0]).toMatchObject({ id: "scan-1", in_method: "qr", mode: "in_person" });
    expect(rows("clinic_online_marks")[0]).toMatchObject({ outcome: "in_person" });
  });

  it("a held mark becomes present online once the class is over, and the admin's session screen shows it", async () => {
    const a = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] });
    await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [a.data.requests[0].id], decision: "approve" });
    at(Date.parse("2026-11-17T05:00:00Z")); // during the class
    const during = await get(live, `/clinic/admin/sessions/${TUE1}/attendance`, T.admin, { id: TUE1 });
    expect(during.data.rows.find((r: { userId: string }) => r.userId === STUDENT_ID)).toMatchObject({ onlineHeld: true, inAt: null });
    at(Date.parse("2026-11-17T12:00:00Z"));
    const after = await get(live, `/clinic/admin/sessions/${TUE1}/attendance`, T.view, { id: TUE1 });
    expect(after.data.rows.find((r: { userId: string }) => r.userId === STUDENT_ID)).toMatchObject({ online: true, status: "present", manual: false });
    const tr = await get(trackers, "/clinic/admin/trackers", T.view);
    expect(tr.data.rows.find((r: { userId: string }) => r.userId === STUDENT_ID).attendance).toMatchObject({ online: 1 });
  });

  it("a hand mark IN on an online row turns it in person, with or without a time picked (one and many)", async () => {
    await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID, PEER], sessionIds: [SAT] });
    expect(rows("clinic_attendance").every((a: Row) => a.mode === "online")).toBe(true);
    // One, no time picked.
    const one = await send(handMark, `/clinic/admin/sessions/${SAT}/attendance`, T.admin, { userId: STUDENT_ID, direction: "in" }, "POST", { id: SAT });
    expect(one.status).toBe(200);
    const mine = rows("clinic_attendance").find((a: Row) => a.user_id === STUDENT_ID)!;
    expect(mine).toMatchObject({ mode: "in_person", in_method: "manual", marked_by: ADMIN_ID });
    expect(one.data.rows.find((r: { userId: string }) => r.userId === STUDENT_ID).online).toBeUndefined();
    // Many, no time picked.
    const many = await send(bulkMark, `/clinic/admin/sessions/${SAT}/attendance/bulk`, T.admin, { userIds: [PEER], action: "in" }, "POST", { id: SAT });
    expect(many.status).toBe(200);
    expect(rows("clinic_attendance").find((a: Row) => a.user_id === PEER)).toMatchObject({ mode: "in_person", in_method: "manual" });
  });

  it("decline, change to approve, and Undo puts each back exactly", async () => {
    const a = await askEarlier({ sessionIds: [SAT] });
    const id = a.data.requests[0].id;
    const approved = await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [id], decision: "approve" });
    expect(rows("clinic_attendance")).toHaveLength(1);
    const declined = await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [id], decision: "decline", note: "Not a college day" });
    expect(declined.data.changed).toBe(1);
    expect(rows("clinic_attendance")).toHaveLength(0);
    expect(rows("clinic_online_marks")).toHaveLength(0);
    // Undo the decline: approved again, present online again.
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: declined.data.batchId })).data).toEqual({ undone: 1 });
    expect(rows("clinic_online_requests")[0]).toMatchObject({ status: "approved", decision_note: null });
    expect(rows("clinic_attendance")).toHaveLength(1);
    // Undo the approve: waiting again, nothing written.
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: approved.data.batchId })).data).toEqual({ undone: 1 });
    expect(rows("clinic_online_requests")[0]).toMatchObject({ status: "pending", decided_by: null, decided_at: null });
    expect(rows("clinic_attendance")).toHaveLength(0);
    expect(rows("clinic_online_marks")).toHaveLength(0);
    // Twice is refused.
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: approved.data.batchId })).status).toBe(409);
  });

  it("approving skips a class the student has approved leave for (leave wins), counted as skipped", async () => {
    const a = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1, WED] });
    const [tue, wed] = a.data.requests as { id: string; session: { id: string } }[];
    // Leave for Tuesday was approved after the online request was sent.
    rows("clinic_leave_requests").push({ id: "lv-1", user_id: STUDENT_ID, cohort_id: COHORT, kind: "leave", session_ids: [TUE1], leave_at: null, reason: "ill", status: "approved", over_limit: false, assignment_id: null, decided_by: ADMIN_ID, decided_at: null, decision_note: null, created_at: "2026-11-15T00:00:00Z" });
    const d = await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [tue!.id, wed!.id], decision: "approve" });
    expect(d.data).toMatchObject({ changed: 1, skipped: 1 });
    expect(rows("clinic_online_requests").find((r: Row) => r.id === tue!.id)!.status).toBe("pending");
    expect(rows("clinic_online_marks").map((m: Row) => m.session_id)).toEqual([WED]);
    // Mark online skips it too.
    const asg = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID], sessionIds: [TUE1], dryRun: true });
    expect(asg.data).toMatchObject({ marked: 0, held: 0, skipped: { onLeave: 1 } });
  });

  it("a decision that changes nothing makes no action (nothing to undo, nothing in Recent)", async () => {
    const a = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] });
    const id = a.data.requests[0].id;
    await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [id], decision: "approve" });
    expect(rows("clinic_online_batches")).toHaveLength(1);
    const same = await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [id], decision: "approve" });
    expect(same.data).toMatchObject({ changed: 0, skipped: 1, batchId: null });
    // Withdrawn while the admin decided: the update finds nothing to change.
    const b = await send(askOnline, "/clinic/online", T.student, { sessionIds: [WED] });
    await send(withdraw, `/clinic/online/${b.data.requests[0].id}`, T.student, undefined, "DELETE", { id: b.data.requests[0].id });
    const late = await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [b.data.requests[0].id], decision: "decline" });
    expect(late.data).toMatchObject({ changed: 0, batchId: null });
    expect(rows("clinic_online_batches")).toHaveLength(1);
  });

  it("an Undo that fails partway is not marked undone, and pressing it again finishes the rest", async () => {
    // Mark online: removing the present rows fails the first time.
    const r = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID], sessionIds: [SAT] });
    G.db.missing.add("clinic_attendance");
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: r.data.batchId })).status).toBe(503);
    G.db.missing.delete("clinic_attendance");
    expect(rows("clinic_online_batches").find((b: Row) => b.id === r.data.batchId)!.undone_at ?? null).toBeNull();
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: r.data.batchId })).data).toEqual({ undone: 1 });
    expect(rows("clinic_attendance")).toHaveLength(0);
    expect(rows("clinic_online_marks")).toHaveLength(0);
    // Approve: the request goes back to waiting, then removing its mark fails; the second press removes it.
    const a = await askEarlier({ sessionIds: [SAT] });
    const d = await send(decide, "/clinic/admin/online/decide", T.admin, { ids: [a.data.requests[0].id], decision: "approve" });
    expect(rows("clinic_attendance")).toHaveLength(1);
    G.db.missing.add("clinic_attendance");
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: d.data.batchId })).status).toBe(503);
    G.db.missing.delete("clinic_attendance");
    expect(rows("clinic_online_requests")[0]!.status).toBe("pending");
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: d.data.batchId })).data).toEqual({ undone: 1 });
    expect(rows("clinic_attendance")).toHaveLength(0);
    expect(rows("clinic_online_marks")).toHaveLength(0);
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: d.data.batchId })).status).toBe(409);
  });

  it("the queue: chips with counts, waiting oldest first, names", async () => {
    await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] });
    await send(askOnline, "/clinic/online", T.peer, { sessionIds: [TUE1] });
    const q = await get(queue, "/clinic/admin/online", T.view);
    expect(q.status).toBe(200);
    expect(q.data).toMatchObject({ ready: true, status: "pending", counts: { pending: 2, approved: 0, declined: 0 } });
    expect(q.data.requests.map((r: { name: string }) => r.name).sort()).toEqual(["Asha Rao", "Peer Two"].sort());
  });
});

describe("online attendance: the admin assigns", () => {
  it("every Tuesday for two weeks, two students: a count first, then marks held for future classes; Undo removes them all", async () => {
    const body = { cohortId: COHORT, userIds: [STUDENT_ID, PEER], rule: { weekdays: [2], from: "2026-11-16", to: "2026-12-01" }, reason: "College on Tuesdays" };
    const dry = await send(assign, "/clinic/admin/online/assign", T.admin, { ...body, dryRun: true });
    expect(dry.status).toBe(200);
    expect(dry.data).toMatchObject({ batchId: null, students: 2, marked: 0, held: 6 });
    expect(dry.data.sessions.map((s: { id: string }) => s.id)).toEqual([TUE1, TUE2, TUE3]);
    expect(rows("clinic_online_marks")).toHaveLength(0);
    const r = await send(assign, "/clinic/admin/online/assign", T.admin, body);
    expect(r.data).toMatchObject({ marked: 0, held: 6 });
    expect(rows("clinic_online_marks")).toHaveLength(6);
    expect(rows("clinic_online_marks").every((m: Row) => m.source === "admin" && m.granted_by === ADMIN_ID && m.reason === "College on Tuesdays")).toBe(true);
    // The same again: all already there.
    const again = await send(assign, "/clinic/admin/online/assign", T.admin, body);
    expect(again.data).toMatchObject({ batchId: null, skipped: { already: 6, inPerson: 0, onLeave: 0 } });
    // The week view shows the held mark.
    const opts = await get(assignOptions, `/clinic/admin/online/assign?cohort=${COHORT}`, T.view);
    expect(opts.data.batches[0]).toMatchObject({ kind: "assign", students: 2, sessions: 3, undone: false });
    expect((await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: r.data.batchId })).data).toEqual({ undone: 6 });
    expect(rows("clinic_online_marks")).toHaveLength(0);
  });

  it("a past class is marked present at once; someone who came in person is skipped", async () => {
    rows("clinic_attendance").push({ id: "scan-p", session_id: SAT, user_id: PEER, in_at: "2026-11-14T04:31:00.000Z", out_at: "2026-11-14T06:30:00.000Z", in_method: "qr", out_method: "qr", note: null, marked_by: null });
    const r = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID, PEER], sessionIds: [SAT, OLD] });
    // Asha for both classes, Peer for the older one only.
    expect(r.data).toMatchObject({ marked: 3, held: 0, skipped: { inPerson: 1 } });
    expect(rows("clinic_attendance").filter((a: Row) => a.mode === "online").map((a: Row) => `${a.session_id}|${a.user_id}`).sort()).toEqual([`${OLD}|${STUDENT_ID}`, `${OLD}|${PEER}`, `${SAT}|${STUDENT_ID}`].sort());
    const undone = await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: r.data.batchId });
    expect(undone.data.undone).toBe(3);
    expect(rows("clinic_attendance")).toHaveLength(1);
    expect(rows("clinic_attendance")[0]!.id).toBe("scan-p");
  });

  it("students are told 2 minutes after the marks count, once per action; an Undo in that time sends nothing", async () => {
    const told = () => rows("notifications").filter((n: Row) => n.title === "Online attendance added");
    // Undone within the 2 minutes: nobody is ever told.
    const first = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID], sessionIds: [SAT] });
    expect(told()).toHaveLength(0);
    await send(undo, "/clinic/admin/online/undo", T.admin, { batchId: first.data.batchId });
    at(NOW + 3 * 60_000);
    await get(myAttendance, "/clinic/attendance", T.student);
    expect(told()).toHaveLength(0);
    // Kept: one notice per student, after the grace, never twice.
    const r = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID, PEER], sessionIds: [SAT, TUE1], reason: "College" });
    expect(r.data).toMatchObject({ marked: 2, held: 2 });
    await get(trackers, "/clinic/admin/trackers", T.admin);
    expect(told()).toHaveLength(0);
    at(NOW + 6 * 60_000);
    await get(trackers, "/clinic/admin/trackers", T.admin);
    expect(told().map((n: Row) => n.user_id).sort()).toEqual([STUDENT_ID, PEER].sort());
    expect(told()[0]!.body).toMatch(/Therapy skills on .*: you are marked present online\. College/);
    await get(trackers, "/clinic/admin/trackers", T.admin);
    expect(told()).toHaveLength(2);
    // Tuesday's class (held) is told only after it is over and counted.
    at(Date.parse("2026-11-17T12:00:00Z"));
    await get(trackers, "/clinic/admin/trackers", T.admin);
    expect(told()).toHaveLength(2);
    at(Date.parse("2026-11-17T12:03:00Z"));
    await get(trackers, "/clinic/admin/trackers", T.admin);
    expect(told()).toHaveLength(4);
  });

  it("refuses OPD and other cohorts' students in words", async () => {
    const opd = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID], sessionIds: [OPD] });
    expect(opd.status).toBe(400);
    expect(opd.error?.message).toMatch(/not an in-person class/);
    const nobody = await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [VIEW_ID], sessionIds: [SAT] });
    expect(nobody.status).toBe(400);
  });
});

describe("online attendance: who may do what", () => {
  it("View Admin reads but never changes; a student never reaches the admin routes", async () => {
    const a = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] });
    const id = a.data.requests[0].id;
    expect((await send(decide, "/clinic/admin/online/decide", T.view, { ids: [id], decision: "approve" })).status).toBe(403);
    expect((await send(assign, "/clinic/admin/online/assign", T.view, { cohortId: COHORT, userIds: [STUDENT_ID], sessionIds: [TUE1] })).status).toBe(403);
    expect((await send(undo, "/clinic/admin/online/undo", T.view, { batchId: id })).status).toBe(403);
    expect((await get(queue, "/clinic/admin/online", T.student)).status).toBe(403);
    expect((await send(decide, "/clinic/admin/online/decide", T.student, { ids: [id], decision: "approve" })).status).toBe(403);
    expect((await get(queue, "/clinic/admin/online", T.view)).status).toBe(200);
    expect(rows("clinic_online_requests")[0]!.status).toBe("pending");
  });
});

describe("online attendance: before the database step", () => {
  beforeEach(() => seed(ONLINE_TABLES));

  it("reads are quiet, writes say it is not switched on, the rest of the clinic works", async () => {
    const mine = await get(myOnline, "/clinic/online", T.student);
    expect(mine.status).toBe(200);
    expect(mine.data).toMatchObject({ ready: false, choices: [], requests: [] });
    const ask = await send(askOnline, "/clinic/online", T.student, { sessionIds: [TUE1] });
    expect(ask.status).toBe(503);
    expect(ask.error?.message).toMatch(/not switched on/);
    expect((await get(queue, "/clinic/admin/online", T.admin)).data).toMatchObject({ ready: false, requests: [] });
    expect((await get(assignOptions, "/clinic/admin/online/assign", T.admin)).data).toMatchObject({ ready: false });
    expect((await send(assign, "/clinic/admin/online/assign", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID], sessionIds: [TUE1] })).status).toBe(503);
    expect((await get(today, "/clinic/today", T.student)).status).toBe(200);
    expect((await get(myAttendance, "/clinic/attendance", T.student)).status).toBe(200);
    expect((await get(trackers, "/clinic/admin/trackers", T.admin)).status).toBe(200);
  });
});
