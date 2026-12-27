import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
const notice = vi.hoisted(() => ({ sent: vi.fn(async (_i: { userIds: string[]; title: string; text: string }) => 1) }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: notice.sent }));

import type { Db } from "./data";
import { liveAttendance, studentDetail } from "./admin";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { confirm, makeTicket } from "./scan-flow";
import { decideLeaving, leaveInfo, leavingsToSee, leaveSession, liveDay, undoLeave } from "./session-leave";
import { getMyAttendance } from "./student";
import { instant } from "./time";
import { endSession, setTracking } from "./tracking-admin";

const DAY = "2026-12-16";
const at = (t: string, d = DAY) => instant(d, t);
const ist = (t: string, d = DAY) => new Date(at(t, d)).toISOString();
const [A, B, C] = [sid(0), sid(1), sid(2)];
const SES = "5e5e5e5e-0000-4000-8000-0000000000c1"; // class 11:00 to 13:00
const OPD = "5e5e5e5e-0000-4000-8000-0000000000c2";
const SECRET = "a".repeat(64);

type World = Db & { tables: Record<string, Record<string, unknown>[]>; log: { table: string; op: string }[]; unique: Record<string, string[][]> };
const mark = (u: string, over: Record<string, unknown> = {}) => ({ id: `m-${u}`, session_id: SES, user_id: u, in_at: ist("11:02"), out_at: null, in_method: "qr", out_method: null, note: null, marked_by: null, in_attempt: "scan-in-1", out_attempt: null, on_time: false, on_time_by: null, on_time_at: null, updated_at: ist("11:02"), ...over });
function world(over: Record<string, Record<string, unknown>[]> = {}, missing: string[] = [], tracking: Record<string, unknown> = {}): World {
  const s = { title: "Case discussion", date: DAY, cohort_ids: [COHORT], status: "scheduled", compulsory: true };
  const db = seedOpd({
    settings: opdSettings({ engine_mode: "off" }),
    missing: ["clinic_opd_rounds", "clinic_online_marks", ...missing],
    extra: {
      clinic_sessions: [
        { ...s, id: SES, kind: "class", start_time: "11:00:00", end_time: "13:00:00", tracking_started_at: ist("10:55"), tracking_started_by: ADMIN, tracking_stopped_at: null, tracking_stopped_by: null, tracking_ended_at: null, tracking_ended_by: null, ...tracking },
        { ...s, id: OPD, kind: "opd_evening", start_time: "17:00:00", end_time: "20:00:00" },
      ],
      clinic_session_secrets: [{ session_id: SES, secret: SECRET }],
      clinic_attendance: [mark(A), mark(B)],
      clinic_session_leaves: [],
      clinic_attendance_removed: [],
      ...over,
    },
  }) as unknown as World;
  db.unique.clinic_attendance = [["session_id", "user_id"]];
  return db;
}
const row = (db: World, u = A) => db.tables.clinic_attendance!.find((m) => m.user_id === u && m.session_id === SES)!;
const status = async (db: World, u: string, now: number) => (await liveAttendance(db, SES, now)).rows.find((r) => r.userId === u)!.status;
const tap = (n: number, over = {}) => ({ attemptId: `leave-tap-${n}`, ...over });

beforeEach(() => notice.sent.mockClear());

describe("leaving with one tap", () => {
  it("free in the last 15 minutes and after the end; before that a reason is needed", async () => {
    const db = world();
    expect(await leaveInfo(db, A, SES, at("12:00"))).toMatchObject({ ready: true, canLeave: true, reasonNeeded: true, freeFrom: ist("12:45") });
    await expect(leaveSession(db, A, SES, tap(1), at("12:44"))).rejects.toMatchObject({ code: "bad_request", details: { reason: "reason_needed", freeFrom: ist("12:45") } });
    expect(row(db).out_at).toBeNull();
    expect(db.tables.clinic_session_leaves).toEqual([]);
    expect(await leaveSession(db, A, SES, tap(1), at("12:45"))).toMatchObject({ at: ist("12:45"), early: false, already: false, minutes: 103, message: "You left at 12:45 pm." });
    expect(row(db)).toMatchObject({ in_at: ist("11:02"), in_method: "qr", out_method: "tap" });
    expect(await leaveSession(db, B, SES, tap(2, { reason: "Travel" }), at("12:00"))).toMatchObject({ early: true, reason: "Travel" });
    expect((await liveDay(db, await liveAttendance(db, SES, at("12:50")), at("12:50"))).people[B]).toEqual({ leaving: { at: ist("12:00"), arrivedAt: ist("12:00"), early: true, reason: "Travel", decision: null } });
    expect(await status(db, B, at("14:30"))).toBe("present");
  });

  it("an approved leave early needs no second reason", async () => {
    const db = world({ clinic_leave_requests: [{ id: "l", user_id: A, cohort_id: COHORT, kind: "early", session_ids: [SES], leave_at: "12:00:00", status: "approved", created_at: ist("08:00") }] });
    expect(await leaveSession(db, A, SES, tap(1), at("12:05"))).toMatchObject({ early: false });
  });

  it("never makes a row, never a check-in, never an OPD, never another batch's class", async () => {
    const db = world({ clinic_attendance: [mark(B, { in_at: null, in_method: null })] });
    for (const u of [A, B]) await expect(leaveSession(db, u, SES, tap(1), at("12:50"))).rejects.toMatchObject({ details: { reason: "not_in" } });
    await expect(leaveSession(db, A, OPD, tap(1), at("19:50"))).rejects.toThrow(/OPD/);
    db.tables.cohort_members = db.tables.cohort_members!.filter((m) => m.user_id !== C);
    await expect(leaveSession(db, C, SES, tap(1), at("12:50"))).rejects.toMatchObject({ code: "not_found" });
    expect(db.log).toEqual([]);
  });

  it("sent again by the queue: the same answer and nothing written; another tap says already", async () => {
    const db = world();
    const first = await leaveSession(db, A, SES, tap(1, { tappedAt: ist("12:50") }), at("13:20"));
    expect(first.at).toBe(ist("12:50"));
    db.log.length = 0;
    expect(await leaveSession(db, A, SES, tap(1, { tappedAt: ist("12:50") }), at("13:21"))).toEqual(first);
    expect(await leaveSession(db, A, SES, tap(2), at("13:22"))).toMatchObject({ already: true, at: ist("12:50") });
    expect(db.log).toEqual([]);
  });

  it("a lost second write is finished by the next try", async () => {
    const db = world({ clinic_attendance: [mark(A, { out_at: ist("12:00"), out_method: "tap", out_attempt: "leave-tap-1" })] });
    expect(await leaveSession(db, A, SES, tap(1, { reason: "Family", tappedAt: ist("12:00") }), at("12:01"))).toMatchObject({ at: ist("12:00"), reason: "Family", already: false });
    expect(db.tables.clinic_session_leaves).toMatchObject([{ user_id: A, reason: "Family", early: true }]);
  });

  it("scanning out still works, before and after a tap", async () => {
    const db = world();
    const out = (u: string, now: number) => confirm(db, u, { ticket: makeTicket(SECRET, u, SES, "qr", now).ticket, direction: "out", attemptId: "scan-out-01" }, now);
    expect(await out(A, at("12:30"))).toMatchObject({ already: false, at: ist("12:30") });
    expect(await leaveSession(db, A, SES, tap(1), at("12:50"))).toMatchObject({ already: true, at: ist("12:30") });
    await leaveSession(db, B, SES, tap(2), at("12:50"));
    expect(await out(B, at("12:55"))).toMatchObject({ already: true, at: ist("12:50") });
  });

  it("a tap that waited for internet while End signed them out: the tap is the time; a later tap changes nothing", async () => {
    const db = world();
    await setTracking(db, SES, { action: "end" }, ADMIN, at("13:00"));
    expect(row(db).out_at).toBe(ist("13:00"));
    expect(await leaveSession(db, A, SES, tap(1, { tappedAt: ist("12:20"), reason: "Travel" }), at("13:10"))).toMatchObject({ already: false, at: ist("12:20"), early: true });
    expect(await leaveSession(db, B, SES, tap(2, { tappedAt: ist("13:05") }), at("13:10"))).toMatchObject({ already: true, at: ist("13:00") });
  });

  it("End pressed while someone scans in: they are in once, or told it ended, never in and then missed", async () => {
    for (const first of ["scan", "end"]) {
      const db = world();
      const { ticket } = makeTicket(SECRET, C, SES, "qr", at("12:59"));
      const scan = () => confirm(db, C, { ticket, direction: "in", attemptId: "scan-of-c-1" }, at("13:00"));
      const end = () => setTracking(db, SES, { action: "end" }, ADMIN, at("13:00"));
      const [x, y] = await Promise.allSettled(first === "scan" ? [scan(), scan(), end()] : [end(), scan(), scan()]).then((r) => (first === "scan" ? [r[0], r[1]] : [r[1], r[2]]));
      const mine = db.tables.clinic_attendance!.filter((m) => m.user_id === C);
      const said = [x, y].some((r) => r!.status === "fulfilled");
      expect(mine).toHaveLength(said ? 1 : 0);
      if (said) expect(["present", "late", "in", "no_scan_out"]).toContain(await status(db, C, at("15:00")));
      expect(row(db, A).out_at).toBe(ist("13:00"));
    }
  });

  it("closed an hour after the end; no patient details in the reason", async () => {
    const db = world();
    await expect(leaveSession(db, A, SES, tap(1), at("14:01"))).rejects.toMatchObject({ details: { reason: "closed" } });
    await expect(leaveSession(db, A, SES, tap(1, { reason: "call 9876543210" }), at("12:00"))).rejects.toThrow(/Patients must not be named/);
    expect(await leaveSession(db, A, SES, tap(1, { tappedAt: ist("13:55") }), at("20:00"))).toMatchObject({ at: ist("13:55") });
  });

  it("before the database step: not ready, nothing written, and scanning out works", async () => {
    const db = world({}, ["clinic_session_leaves"]);
    expect(await leaveInfo(db, A, SES, at("12:50"))).toMatchObject({ ready: false, canLeave: false });
    await expect(leaveSession(db, A, SES, tap(1), at("12:50"))).rejects.toMatchObject({ code: "unavailable" });
    await expect(decideLeaving(db, SES, { userId: A, decision: "fine" }, ADMIN, at("13:50"))).rejects.toMatchObject({ code: "unavailable" });
    expect(await liveDay(db, await liveAttendance(db, SES, at("12:50")), at("12:50"))).toEqual({ dayReady: false, papersFirst: false, people: {} });
    expect(db.log).toEqual([]);
    expect(await confirm(db, A, { ticket: makeTicket(SECRET, A, SES, "qr", at("12:50")).ticket, direction: "out", attemptId: "scan-out-01" }, at("12:50"))).toMatchObject({ already: false });
  });
});

describe("what the admin decides", () => {
  it("absent counts as missed, and taking it back gives the exact times back", async () => {
    const db = world();
    await leaveSession(db, A, SES, tap(1, { reason: "Other" }), at("11:20"));
    const before = { ...row(db) };
    await expect(decideLeaving(db, SES, { userId: A, decision: "absent" }, ADMIN, at("12:00"))).rejects.toThrow(/End the session first/);
    expect(row(db)).toEqual(before);
    const now = at("15:00");
    expect(await decideLeaving(db, SES, { userId: A, decision: "left_early" }, ADMIN, now)).toMatchObject({ leaving: { decision: "left_early" } });
    expect(await status(db, A, now)).toBe("present");
    expect(notice.sent).not.toHaveBeenCalled();
    expect((await getMyAttendance(db, A, COHORT, now)).summary.percent).toBe(100);

    await decideLeaving(db, SES, { userId: A, decision: "absent", note: "Too short" }, ADMIN, now);
    expect(await status(db, A, now)).toBe("absent");
    expect((await getMyAttendance(db, A, COHORT, now)).summary).toMatchObject({ percent: 0, absent: 1 });
    expect(notice.sent.mock.calls[0]![0]).toMatchObject({ userIds: [A], title: "Case discussion counts as missed", text: "You left at 11:20 am, so this class counts as missed. Too short" });
    // Pressed again: nothing more happens.
    await decideLeaving(db, SES, { userId: A, decision: "absent" }, ADMIN, at("15:01"));
    expect(db.tables.clinic_attendance_removed).toHaveLength(1);
    await expect(leaveSession(db, A, SES, tap(5), at("13:59"))).rejects.toThrow(/counts as missed/);

    expect(await decideLeaving(db, SES, { userId: A, decision: "fine" }, ADMIN, at("15:02"))).toMatchObject({ leaving: { decision: "fine", at: ist("11:20"), reason: "Other" } });
    expect(row(db)).toEqual(before);
    expect(notice.sent).toHaveBeenCalledTimes(2);
  });

  it("also for someone who scanned out in an older app; not for someone still in", async () => {
    const db = world({ clinic_attendance: [mark(A, { out_at: ist("11:30"), out_method: "qr" }), mark(B)] });
    expect(await decideLeaving(db, SES, { userId: A, decision: "left_early" }, ADMIN, at("13:30"))).toMatchObject({ leaving: { at: ist("11:30"), early: true, reason: null } });
    await expect(decideLeaving(db, SES, { userId: B, decision: "absent" }, ADMIN, at("13:30"))).rejects.toThrow(/not left yet/);
  });
});

describe("ending with an earlier time", () => {
  const end = (db: World, t: string, now: string) => setTracking(db, SES, { action: "end", at: ist(t) }, ADMIN, at(now));

  it("signs everyone out at that time; again with another time corrects End and only its own sign-outs", async () => {
    const db = world({ clinic_attendance: [mark(A), mark(B, { out_at: ist("12:40"), out_method: "qr" }), mark(C, { out_at: ist("12:58"), out_method: "tap" })] });
    expect((await end(db, "12:55", "13:10")).tracking).toMatchObject({ state: "ended", endedAt: ist("12:55") });
    expect([A, B, C].map((u) => row(db, u).out_at)).toEqual([ist("12:55"), ist("12:40"), ist("12:58")]);
    expect((await end(db, "12:30", "13:20")).tracking!.endedAt).toBe(ist("12:30"));
    expect([A, B, C].map((u) => row(db, u).out_at)).toEqual([ist("12:30"), ist("12:40"), ist("12:58")]);
    // Reopen still finds exactly the sign-outs End made.
    await setTracking(db, SES, { action: "reopen" }, ADMIN, at("13:25"));
    expect([A, B, C].map((u) => row(db, u).out_at)).toEqual([null, ist("12:40"), ist("12:58")]);
  });

  it("forgotten until the evening: End with a time still works, End without one says it is over as before", async () => {
    const db = world();
    await expect(setTracking(db, SES, { action: "end" }, ADMIN, at("19:00"))).rejects.toThrow(/session is over/);
    await end(db, "13:00", "19:00");
    expect(row(db).out_at).toBe(ist("13:00"));
  });

  it("refuses the future, before Start, before someone came in, and before the End database step", async () => {
    const db = world();
    await expect(end(db, "13:10", "13:00")).rejects.toThrow(/already passed/);
    await expect(end(db, "10:00", "13:00")).rejects.toThrow(/pressed Start/);
    await expect(end(db, "11:00", "13:00")).rejects.toThrow(/came in at 11:02 am/);
    expect(db.log).toEqual([]);
    const old = world();
    delete old.tables.clinic_sessions![0]!.tracking_ended_at;
    await expect(end(old, "12:55", "13:00")).rejects.toMatchObject({ details: { reason: "not_ready" } });
  });
});

describe("Leave pressed by mistake", () => {
  const seen = async (db: World, now: number) => {
    const live = await liveAttendance(db, SES, now);
    return { row: live.rows.find((r) => r.userId === A)!, leaving: (await liveDay(db, live, now)).people[A], today: await leavingsToSee(db, [SES], ist("00:00"), now) };
  };

  it("undone within 5 minutes: in again since the same moment, and the admin never saw it", async () => {
    const db = world();
    expect(await leaveSession(db, A, SES, tap(1, { reason: "Travel" }), at("12:00"))).toMatchObject({ undoUntil: ist("12:05") });
    expect((await leaveInfo(db, A, SES, at("12:02"))).undoUntil).toBe(ist("12:05"));
    const before = await seen(db, at("12:04"));
    expect([before.row.status, before.row.outAt, before.leaving, before.today]).toEqual(["in", null, undefined, []]);
    expect(await undoLeave(db, A, SES, at("12:04"))).toEqual({ sessionId: SES, inAt: ist("11:02"), outAt: null, message: "You are in since 11:02 am." });
    expect(row(db)).toMatchObject({ in_at: ist("11:02"), out_at: null, out_method: null });
    expect(db.tables.clinic_session_leaves).toEqual([]);
    // Pressed twice: the same answer. The first press arriving again never signs them out.
    expect(await undoLeave(db, A, SES, at("12:04"))).toMatchObject({ outAt: null });
    await expect(leaveSession(db, A, SES, tap(1, { reason: "Travel" }), at("12:05"))).rejects.toMatchObject({ details: { reason: "undone" } });
    // Leaving for real later counts until then.
    expect(await leaveSession(db, A, SES, tap(2), at("12:50"))).toMatchObject({ at: ist("12:50"), minutes: 108 });
  });

  it("each time is written down for the admin, on the person's line only; an old press never comes back; without the step all works", async () => {
    const db = world({ clinic_leave_backs: [] });
    db.unique.clinic_leave_backs = [["session_id", "user_id", "left_at"]];
    for (const [n, out, back] of [[1, "12:00", "12:03"], [2, "12:10", "12:11"]] as const) {
      await leaveSession(db, A, SES, tap(n, { reason: "Travel" }), at(out));
      await undoLeave(db, A, SES, at(back));
    }
    const live = await liveAttendance(db, SES, at("12:12"));
    expect(live.rows.find((r) => r.userId === A)!.backs).toEqual([{ left: ist("12:00"), back: ist("12:03") }, { left: ist("12:10"), back: ist("12:11") }]);
    expect(live.rows.find((r) => r.userId === B)!.backs).toBeUndefined();
    await expect(leaveSession(db, A, SES, tap(1, { reason: "Travel" }), at("12:15"))).rejects.toMatchObject({ details: { reason: "undone" } });
    const before = world({}, ["clinic_leave_backs"]);
    await leaveSession(before, A, SES, tap(1, { reason: "Travel" }), at("12:00"));
    expect(await undoLeave(before, A, SES, at("12:03"))).toMatchObject({ outAt: null });
    expect((await liveAttendance(before, SES, at("12:04"))).rows.find((r) => r.userId === A)!.backs).toBeUndefined();
  });

  it("the files say the same as the list while it can still be undone", async () => {
    const db = world();
    await leaveSession(db, A, SES, tap(1, { reason: "Travel" }), at("12:00"));
    const mine = async (now: number) => (await studentDetail(db, A, COHORT, now)).sessions.find((s) => s.id === SES)!.my;
    expect(await mine(at("12:04"))).toMatchObject({ outAt: null, status: "in" });
    expect((await mine(at("12:04"))).leaveUndoUntil).toBeUndefined();
    expect(await mine(at("12:05"))).toMatchObject({ outAt: ist("12:00") });
  });

  it("after 5 minutes the time of the press counts, he sees it, and only he can change it", async () => {
    const db = world();
    await leaveSession(db, A, SES, tap(1, { reason: "Travel" }), at("12:00"));
    await expect(undoLeave(db, A, SES, at("12:05"))).rejects.toMatchObject({ code: "conflict", details: { reason: "too_late" } });
    const now = await seen(db, at("12:05"));
    expect(now.row).toMatchObject({ outAt: ist("12:00"), minutes: 58 });
    expect(now.leaving).toMatchObject({ leaving: { at: ist("12:00"), reason: "Travel" } });
    expect(now.today).toHaveLength(1);
  });

  it("a press that arrives late has only the rest of its 5 minutes; a scan out has none", async () => {
    const db = world({ clinic_attendance: [mark(A), mark(B, { out_at: ist("12:00"), out_method: "qr" })] });
    expect(await leaveSession(db, A, SES, tap(1, { reason: "Travel", tappedAt: ist("12:00") }), at("12:20"))).toMatchObject({ undoUntil: null });
    await expect(undoLeave(db, A, SES, at("12:20"))).rejects.toMatchObject({ details: { reason: "too_late" } });
    await expect(undoLeave(db, B, SES, at("12:01"))).rejects.toMatchObject({ details: { reason: "nothing" } });
    await expect(undoLeave(db, C, SES, at("12:01"))).rejects.toMatchObject({ details: { reason: "nothing" } });
  });

  it("the session ended meanwhile: undone means gone with everybody, never still in", async () => {
    const db = world();
    await leaveSession(db, A, SES, tap(1, { reason: "Travel" }), at("12:40"));
    await endSession(db, db.tables.clinic_sessions!.find((s) => s.id === SES) as never, ADMIN, at("12:42"));
    expect((await seen(db, at("12:43"))).row.outAt).toBe(ist("12:42"));
    expect(await undoLeave(db, A, SES, at("12:43"))).toMatchObject({ outAt: ist("12:42") });
    expect(row(db)).toMatchObject({ out_at: ist("12:42"), out_method: "manual" });
  });
});

describe("how they came in", () => {
  it("scanned or typed, for the admin; by hand and online say nothing", async () => {
    const db = world({ clinic_attendance: [mark(A), mark(B, { in_method: "code" }), mark(C, { in_method: "manual" })] });
    const rows = (await liveAttendance(db, SES, at("12:00"))).rows;
    expect([A, B, C].map((u) => rows.find((r) => r.userId === u)!.how)).toEqual(["scanned", "typed", undefined]);
    expect(JSON.stringify(await getMyAttendance(db, B, null, at("12:00")))).not.toMatch(/typed|"code"/);
  });
});
