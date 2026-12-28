import { beforeEach, describe, expect, it, vi } from "vitest";

/** An OPD day and its session stay together: moving, stopping a weekly OPD, older paths that add days, and a leave answered while it is cancelled. */
vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ sent: [] as { userIds: readonly string[]; title: string; text: string }[] }));
vi.mock("@/lib/test-mode/server", () => ({ assertSandboxCohorts: async () => undefined, currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({
  notifyClinic: async (n: { userIds: readonly string[]; title: string; text: string }) => (h.sent.push(n), n.userIds.length),
  notifyClinicResult: async (n: { userIds: readonly string[]; title: string; text: string }) => (h.sent.push(n), { notified: n.userIds.length, failed: 0 }),
}));

import { ApiFail } from "@/lib/app-api/respond";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { changeSeries, moveAssignment, patchSession, publishPlan, stopRepeating } from "./admin";
import type { Db } from "./data";
import { cancelLeave } from "./student";
import { syncSchedule } from "./teams";

const C = "c0c0c0c0-0000-4000-8000-000000000001";
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const [A, B] = [1, 2].map((n) => `11111111-1111-4111-8111-11111111111${n}`) as [string, string];
const SLOT = "51000000-0000-4000-8000-000000000001";
const NOW = Date.parse("2026-11-11T05:30:00Z"); // Wed 11 Nov, 11:00 in India
const FRI = ["2026-11-13", "2026-11-20", "2026-11-27", "2026-12-04"];
const sid = (i: number) => `5e000000-0000-4000-8000-00000000000${i + 1}`;
type Row = Record<string, unknown>;

let t: TestDb;
const db = () => t as unknown as Db;
const day = (id: string, user_id: string, date: string, state = "published", batch = "morning"): Row => ({ id, cohort_id: C, user_id, date, batch, state, source: "new", published_at: null });
const rows = (name: string) => t.tables[name] as Row[];
const statusOf = (i: number) => rows("clinic_sessions").find((s) => s.id === sid(i))?.status ?? "gone";
const failOf = async (p: Promise<unknown>) => {
  const e = await p.then(() => null, (x: unknown) => x);
  expect(e).toBeInstanceOf(ApiFail);
  return e as ApiFail;
};

beforeEach(() => {
  h.sent = [];
  t = makeTestDb(
    {
      cohorts: [{ id: C, name: "Batch 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [[A, "Asha"], [B, "Bela"]].map(([id, name]) => ({ id, name, roll_number: null, role: "student", email: `${name}@example.com` })),
      cohort_members: [A, B].map((user_id) => ({ cohort_id: C, user_id, added_at: "2026-10-01T00:00:00Z" })),
      clinic_opd_students: [A, B].map((user_id) => ({ cohort_id: C, user_id, shift: "morning", on_list: true, status: "active" })),
      clinic_opd_settings: [{ cohort_id: C, seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: 3, evening: 3 }])), cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 0 }],
      clinic_timetable_slots: [{ id: SLOT, cohort_ids: [C], weekday: 5, start_time: "10:00", end_time: "13:00", kind: "opd_morning", title: "OPD Morning", place: null, online_link: null, compulsory: false, valid_from: "2026-11-01", valid_to: "2026-12-31", active: true, skip_dates: [] }],
      clinic_sessions: FRI.map((date, i) => ({ id: sid(i), slot_id: SLOT, date, start_time: "10:00", end_time: "13:00", kind: "opd_morning", status: "scheduled", cohort_ids: [C], title: "OPD Morning", place: null, online_link: null, compulsory: false, origin: "timetable", note: null, moved_from: null })),
      clinic_opd_assignments: [day("a1", A, FRI[0]!), day("a2", B, FRI[0]!), day("a3", B, FRI[2]!)],
      clinic_opd_rounds: [],
      clinic_opd_events: [],
      clinic_opd_pairs: [],
      clinic_teams: [],
      clinic_team_members: [],
      clinic_day_requests: [],
      clinic_leave_requests: [],
      clinic_leave_allowances: [],
      clinic_attendance: [],
      clinic_case_logs: [],
    },
    [],
    { clinic_sessions: [["id"]], clinic_opd_events: [["id"]] },
  );
});

describe("moving an OPD that students are given to", () => {
  it("is refused with the number of students and where to move them, and changes nothing", async () => {
    const before = JSON.stringify(t.tables);
    const e = await failOf(patchSession(db(), sid(0), { date: "2026-11-14" }, ADMIN, NOW));
    expect(e.code).toBe("conflict");
    expect(e.message).toBe("2 students have an OPD day on this session, so nothing was moved. Move the students in the OPD schedule first, then change the session.");
    expect(JSON.stringify(t.tables)).toBe(before);
    expect(h.sent).toEqual([]);
  });
  it("another time of day, or a class instead, is refused too", async () => {
    await failOf(patchSession(db(), sid(0), { kind: "opd_evening" }, ADMIN, NOW));
    await failOf(patchSession(db(), sid(0), { kind: "class" }, ADMIN, NOW));
    expect(rows("clinic_sessions")[0]!.kind).toBe("opd_morning");
  });
  it("one week with students stops the whole series before anything is written", async () => {
    const before = JSON.stringify(t.tables);
    const e = await failOf(changeSeries(db(), sid(1), { date: "2026-11-21" }, ADMIN, NOW));
    expect(e.message).toContain("1 student has an OPD day");
    expect(JSON.stringify(t.tables)).toBe(before);
  });
  it("a new hour on the same day still works and tells those students", async () => {
    const r = await patchSession(db(), sid(0), { start: "10:30" }, ADMIN, NOW);
    expect(r).toMatchObject({ start: "10:30", told: 2 });
    expect(h.sent[0]!.userIds).toEqual([A, B]);
  });
  it("an OPD nobody is given to moves, and says that nobody was told", async () => {
    expect(await patchSession(db(), sid(1), { date: "2026-11-21" }, ADMIN, NOW)).toMatchObject({ date: "2026-11-21", told: 0 });
  });
});

describe("stop repeating a weekly OPD", () => {
  it("counts the cancelled ones apart, without writing", async () => {
    const before = JSON.stringify(t.tables);
    expect(await stopRepeating(db(), SLOT, { dryRun: true }, ADMIN, NOW)).toMatchObject({ removed: 2, cancelled: 2, kept: 0 });
    expect(JSON.stringify(t.tables)).toBe(before);
  });
  it("cancels the days with students, deletes the empty ones, and tells each student their own days", async () => {
    expect(await stopRepeating(db(), SLOT, {}, ADMIN, NOW)).toMatchObject({ removed: 2, cancelled: 2, kept: 0, told: 2 });
    expect([0, 1, 2, 3].map(statusOf)).toEqual(["cancelled", "gone", "cancelled", "gone"]);
    expect(rows("clinic_opd_assignments")).toHaveLength(3);
    const text = (u: string) => h.sent.filter((n) => n.userIds.includes(u)).map((n) => n.text);
    expect(text(A)).toHaveLength(1);
    expect(text(A)[0]).toContain("13 Nov");
    expect(text(A)[0]).not.toContain("27 Nov");
    expect(text(B)).toHaveLength(1);
    expect(text(B)[0]).toMatch(/13 Nov.*27 Nov/);
    expect(rows("clinic_timetable_slots")[0]).toMatchObject({ valid_to: "2026-11-12", skip_dates: FRI });
  });
  it("pressed again it tells nobody twice", async () => {
    await stopRepeating(db(), SLOT, {}, ADMIN, NOW);
    h.sent = [];
    expect(await stopRepeating(db(), SLOT, {}, ADMIN, NOW)).toMatchObject({ removed: 0, told: 0 });
    expect(h.sent).toEqual([]);
  });
});

describe("every new OPD day has a session", () => {
  const made = (date: string, kind: string) => rows("clinic_sessions").filter((s) => s.date === date && s.kind === kind && s.status === "scheduled");
  it("moving one visit makes the session, once", async () => {
    await moveAssignment(db(), { assignmentId: "a1", date: "2026-11-17", batch: "evening" }, ADMIN, NOW);
    await moveAssignment(db(), { assignmentId: "a2", date: "2026-11-17", batch: "evening" }, ADMIN, NOW);
    expect(made("2026-11-17", "opd_evening")).toHaveLength(1);
  });
  it("moving a draft day makes none: nothing is live yet", async () => {
    rows("clinic_opd_assignments").push(day("d1", A, "2026-11-18", "draft"));
    await moveAssignment(db(), { assignmentId: "d1", date: "2026-11-19", batch: "morning" }, ADMIN, NOW);
    expect(made("2026-11-19", "opd_morning")).toHaveLength(0);
  });
  it("the older publish makes them", async () => {
    rows("clinic_opd_assignments").push(day("d1", A, "2026-11-18", "draft"), day("d2", B, "2026-11-18", "draft"));
    await publishPlan(db(), { cohortId: C }, ADMIN, NOW);
    expect(made("2026-11-18", "opd_morning")).toHaveLength(1);
  });
  it("the team rotation makes them", async () => {
    const TEAM = "7ea00000-0000-4000-8000-000000000001";
    Object.assign(rows("clinic_opd_settings")[0]!, { start_date: "2026-11-09", end_date: "2026-11-24" });
    rows("clinic_teams").push({ id: TEAM, cohort_id: C, name: "Team One", batch: "morning", lead_id: A, position: 0, created_at: "2026-11-01T00:00:00Z" });
    rows("clinic_team_members").push(...[A, B].map((user_id) => ({ cohort_id: C, user_id, team_id: TEAM })));
    const r = await syncSchedule(db(), C, ADMIN, NOW, { fillEmpty: true });
    expect(r.added).toBeGreaterThan(0);
    const live = new Set(rows("clinic_opd_assignments").map((a) => a.date as string));
    for (const d of live) expect(made(d, "opd_morning"), d).toHaveLength(1);
  });
});

describe("cancelling a leave request the admin answers at the same moment", () => {
  const L = "1ea00000-0000-4000-8000-000000000001";
  beforeEach(() => void rows("clinic_leave_requests").push({ id: L, user_id: A, cohort_id: C, kind: "leave", session_ids: [sid(0)], reason: "ill", status: "pending" }));
  it("says so, and the approval stays", async () => {
    let reads = 0;
    const racing = { from: (name: string) => {
      // The student's read still saw it waiting; the approval lands before the write.
      if (name === "clinic_leave_requests" && ++reads === 2) rows(name)[0]!.status = "approved";
      return t.from(name);
    } } as unknown as Db;
    const row = { ...rows("clinic_leave_requests")[0] };
    expect(row.status).toBe("pending");
    const e = await failOf(cancelLeave(racing, A, L));
    expect(e.code).toBe("conflict");
    expect(rows("clinic_leave_requests")[0]!.status).toBe("approved");
  });
  it("a waiting one is cancelled as before", async () => {
    expect(await cancelLeave(db(), A, L)).toEqual({ cancelled: true });
    expect(rows("clinic_leave_requests")[0]!.status).toBe("cancelled");
  });
});
