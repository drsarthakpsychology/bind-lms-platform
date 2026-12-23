import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { trackers } from "./admin";
import { ATTENDANCE_MIN_NOT_READY, attendanceMinSchema, minOf, setAttendanceMin } from "./attendance-min";
import { certAttendance } from "./certificate-attendance";
import { adminRequests, decideRequest } from "./requests";
import { waitingElsewhere } from "./requests-count";

/** One Requests page (leave, OPD leave, online) and the attendance a certificate needs (owner, 23 Dec 2026). OPD leave's days: opd-leave.test.ts. */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const S = "11111111-1111-4111-8111-111111111111";
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const CLASS = "5e5e5e5e-0000-4000-8000-000000000001";
const PAST = "5e5e5e5e-0000-4000-8000-000000000002";
const PAST2 = "5e5e5e5e-0000-4000-8000-000000000003";
const LV = "1eaf0000-0000-4000-8000-000000000001";
const OR = "01000000-0000-4000-8000-000000000001";
const RG = "0a000000-0000-4000-8000-000000000001";
/** Friday 13 Nov 2026, 11:00 in India. */
const NOW = Date.parse("2026-11-13T05:30:00Z");
type Row = Record<string, unknown>;

const session = (id: string, date: string) => ({ id, cohort_ids: [COHORT], slot_id: null, date, start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: "Case discussion", place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null });

function world(over: Record<string, Row[]> = {}) {
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [{ id: S, name: "Asha Rao", roll_number: "R1", role: "student", email: "a@example.com" }],
      cohort_members: [{ cohort_id: COHORT, user_id: S, added_at: "2026-11-01T00:00:00Z" }],
      clinic_sessions: [session(CLASS, "2026-11-20"), session(PAST, "2026-11-10"), session(PAST2, "2026-11-11")],
      clinic_attendance: [{ id: "at1", session_id: PAST, user_id: S, in_at: "2026-11-10T04:30:00.000Z", out_at: "2026-11-10T06:30:00.000Z", in_method: "manual", out_method: "manual", note: null, marked_by: ADMIN }],
      clinic_leave_allowances: [{ user_id: S, cohort_id: COHORT, allowance: 2 }],
      clinic_leave_requests: [{ id: LV, user_id: S, cohort_id: COHORT, kind: "leave", session_ids: [CLASS], leave_at: null, reason: "Family function", status: "pending", over_limit: false, decided_by: null, decided_at: null, decision_note: null, created_at: "2026-11-12T00:00:00Z" }],
      clinic_online_requests: [{ id: OR, user_id: S, cohort_id: COHORT, session_id: CLASS, reason: "Travel", status: "pending", decided_by: null, decided_at: null, decision_note: null, batch_id: null, created_at: "2026-11-12T01:00:00Z", updated_at: "2026-11-12T01:00:00Z" }],
      clinic_online_marks: [],
      clinic_online_batches: [],
      clinic_opd_away_ranges: [{ id: RG, user_id: S, cohort_id: COHORT, from_date: "2026-12-01", to_date: "2026-12-02", status: "pending", reason: "Exam", created_by: S, created_at: "2026-11-12T02:00:00Z", decided_by: null, decided_at: null }],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
      clinic_opd_events: [],
      clinic_day_requests: [],
      ...over,
    },
    ["clinic_opd_rounds"],
    { clinic_attendance: [["session_id", "user_id"]], clinic_online_marks: [["session_id", "user_id"]] },
  );
  const t = () => db.tables as Record<string, Row[]>;
  const view = () => adminRequests(db, COHORT, true, NOW);
  const decide = (source: "leave" | "online" | "range", id: string, decision: "approve" | "decline" | "take_back", note?: string) => decideRequest(db, { source, id, decision, ...(note ? { note } : {}) }, ADMIN, NOW);
  return { db, t, view, decide };
}

describe("one Requests page", () => {
  it("three parts, waiting first, with what a leave costs", async () => {
    const w = world();
    const v = await w.view();
    expect(v.sections.leave.waiting).toMatchObject([{ id: LV, name: "Asha Rao", status: "waiting", reason: "Family function", leaves: { uses: 1, left: expect.any(Number), over: false } }]);
    expect(v.sections.opd.waiting).toMatchObject([{ id: RG, source: "range", leaves: null }]);
    expect(v.sections.online.waiting).toMatchObject([{ id: OR, source: "online" }]);
    // The one count on Clinic and Today: leave plus these.
    expect(await waitingElsewhere(w.db, COHORT)).toBe(2);
    expect(JSON.stringify(v)).not.toMatch(/[\u2013\u2014]/);
  });

  it("leave: approve uses a leave, Take back gives it back and it waits again", async () => {
    const w = world();
    const before = (await w.view()).sections.leave.waiting[0]!.leaves;
    expect(await w.decide("leave", LV, "approve")).toMatchObject({ status: "approved" });
    let v = await w.view();
    expect(v.sections.leave.waiting).toEqual([]);
    expect(v.sections.leave.decided).toMatchObject([{ id: LV, status: "approved" }]);
    await expect(w.decide("leave", LV, "approve")).rejects.toThrow();
    // A day later, by any Super Admin: no 15 minute limit here.
    await decideRequest(w.db, { source: "leave", id: LV, decision: "take_back" }, "bbbbbbbb-0000-4000-8000-000000000002", NOW + 24 * 3_600_000);
    v = await w.view();
    expect(v.sections.leave.waiting[0]).toMatchObject({ id: LV, status: "waiting", decidedAt: null, note: null });
    expect(v.sections.leave.waiting[0]!.leaves).toEqual(before);
    await expect(w.decide("leave", LV, "take_back")).rejects.toThrow("already waiting");
  });

  it("decline keeps the reason for the student; Take back clears it", async () => {
    const w = world();
    await w.decide("leave", LV, "decline", "Exam that day");
    expect((await w.view()).sections.leave.decided[0]).toMatchObject({ status: "declined", note: "Exam that day" });
    await w.decide("leave", LV, "take_back");
    expect((await w.view()).sections.leave.waiting[0]).toMatchObject({ note: null });
  });

  it("online: approve holds the mark, Take back removes it", async () => {
    const w = world({ clinic_leave_requests: [] });
    await w.decide("online", OR, "approve");
    expect(w.t().clinic_online_marks).toHaveLength(1);
    await w.decide("online", OR, "take_back");
    expect(w.t().clinic_online_marks).toHaveLength(0);
    expect(w.t().clinic_online_requests![0]).toMatchObject({ status: "pending", decided_at: null });
    // It can be decided again.
    await w.decide("online", OR, "decline");
    expect((await w.view()).sections.online.decided[0]).toMatchObject({ status: "declined" });
  });

  it("days off OPD: approve, then Take back", async () => {
    const w = world();
    await w.decide("range", RG, "approve");
    expect(w.t().clinic_opd_away_ranges![0]!.status).toBe("approved");
    await expect(w.decide("range", RG, "decline")).rejects.toThrow("already decided");
    await w.decide("range", RG, "take_back");
    expect(w.t().clinic_opd_away_ranges![0]!.status).toBe("pending");
  });
});

describe("the attendance a certificate needs is the batch's own setting", () => {
  it("80 until something is saved, or before the database update", () => {
    expect([null, undefined, {}, { attendance_min: null }, { attendance_min: 101 }, { attendance_min: 62.5 }, { attendance_min: "80" }].map((r) => minOf(r))).toEqual([80, 80, 80, 80, 80, 80, 80]);
    expect([0, 60, 100].map((n) => minOf({ attendance_min: n }))).toEqual([0, 60, 100]);
  });
  it("only a whole number from 0 to 100", () => {
    const ok = (min: unknown) => attendanceMinSchema.safeParse({ cohortId: COHORT, min }).success;
    expect([0, 75, 100].map(ok)).toEqual([true, true, true]);
    expect([-1, 101, 62.5, "80", null].map(ok)).toEqual([false, false, false, false, false]);
  });
  it("saved for one batch: the progress list and certificates use it, and it warns only", async () => {
    const w = world();
    // One of two past classes attended: 50 percent.
    expect(await certAttendance(w.db, [S], NOW)).toMatchObject({ min: { [S]: 80 }, percent: { [S]: 50 } });
    expect(await setAttendanceMin(w.db, { cohortId: COHORT, min: 40 }, ADMIN, NOW)).toEqual({ min: 40 });
    expect((await trackers(w.db, COHORT, NOW)).attendanceMin).toBe(40);
    expect((await certAttendance(w.db, [S], NOW)).min[S]).toBe(40);
    // The rest of the batch's settings stay.
    expect(w.t().clinic_opd_settings).toMatchObject([{ cohort_id: COHORT, cases_per_visit: 2, late_minutes: 10, attendance_min: 40 }]);
  });
  it("before the database update, saving says so in plain words and nothing changes", async () => {
    const w = world();
    const from = w.db.from.bind(w.db);
    const db = { ...w.db, from: (t: string) => (t === "clinic_opd_settings" ? Object.assign(Object.create(from(t) as object), { upsert: async () => ({ data: null, error: { code: "PGRST204", message: "Could not find the 'attendance_min' column" } }) }) : from(t)) } as unknown as typeof w.db;
    await expect(setAttendanceMin(db, { cohortId: COHORT, min: 60 }, ADMIN, NOW)).rejects.toThrow(ATTENDANCE_MIN_NOT_READY);
    expect((await trackers(w.db, COHORT, NOW)).attendanceMin).toBe(80);
  });
});
