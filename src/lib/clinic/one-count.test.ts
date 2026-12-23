import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { certificateAttendance } from "./certificate-attendance";
import { loadBundle, myVisits, quotaFor, trackerRow } from "./data";
import { boardRows } from "./engine/board";
import { loadCohort } from "./engine/load";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { myOpdPlan } from "./engine/students";
import { attentionCounts } from "./papers/email-reminders";
import { correctCase, correctCaseLog } from "./papers/records";

const NOW = Date.parse("2026-12-20T06:00:00Z");
const TODAY = "2026-12-20";
const U = sid(0);
const day = (id: string, date: string) => ({ id, cohort_id: COHORT, user_id: U, date, batch: "morning", state: "published", kind: "regular", pinned: false, origin: "admin", created_at: "2026-12-01T00:00:00Z" });
const rec = (id: string, assignment: string | null, slot: number | null, over: object = {}) => ({ id, cohort_id: COHORT, user_id: U, source: assignment ? "opd" : "offline", completion: "completed", assignment_id: assignment, slot, paper_due_on: "2026-12-12", case_date: "2026-12-10", created_at: "2026-12-10T00:00:00Z", ...over });
const session = (id: string, date: string) => ({ id, title: "OPD", kind: "opd_morning", date, start_time: "09:00:00", end_time: "12:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: false });

/** Day a: accepted, corrected to 3 cases but only 2 records. Day b: came, nothing sent. Day c: with the admin. One offline case, PDF late. */
function db() {
  return seedOpd({
    students: 2,
    quota: null,
    settings: opdSettings(),
    extra: {
      clinic_case_quotas: [{ user_id: U, cohort_id: COHORT, base: 8 }],
      clinic_case_extras: [{ id: "e1", user_id: U, cohort_id: COHORT, count: 2, created_at: "2026-12-01T00:00:00Z" }, { id: "e2", user_id: sid(1), cohort_id: COHORT, count: 3, created_at: "2026-12-01T00:00:00Z" }],
      clinic_opd_assignments: [day("a", "2026-12-10"), day("b", "2026-12-14"), day("c", "2026-12-15")],
      clinic_sessions: [session("sa", "2026-12-10"), session("sb", "2026-12-14"), session("sc", "2026-12-15")],
      clinic_attendance: ["sa", "sb", "sc"].map((s) => ({ session_id: s, user_id: U, in_at: "2026-12-10T04:00:00Z", out_at: null })),
      clinic_case_logs: [{ id: "l1", assignment_id: "a", user_id: U, cohort_id: COHORT, date: "2026-12-10", cases: 3, absent: false }],
      clinic_case_records: [rec("r1", "a", 1), rec("r2", "a", 2), rec("r3", "c", 1), rec("r4", "c", 2), rec("o1", null, null), rec("o2", null, null, { completion: "void", void_reason: "twice" })],
      clinic_case_papers: [
        { id: "p1", cohort_id: COHORT, user_id: U, case_id: "r1", kind: "case", status: "approved", version: 1 },
        { id: "p3", cohort_id: COHORT, user_id: U, case_id: "r3", kind: "case", status: "submitted", version: 1 },
      ],
      staff_permissions: [],
    },
  });
}

async function everyScreen(d: ReturnType<typeof db>, u: string) {
  const plan = (await myOpdPlan(d, u, COHORT, NOW))!;
  const b = await loadBundle(d, COHORT, u, { now: NOW });
  const mine = quotaFor(b, u, myVisits(b, u, TODAY));
  const loaded = (await loadCohort(d, COHORT, NOW))!;
  const board = (await boardRows(d, loaded, NOW)).rows.find((r) => r.userId === u)!;
  const tracker = trackerRow(await loadBundle(d, COHORT, undefined, { now: NOW }), { userId: u, name: null, roll: null }, TODAY, NOW);
  const cert = (await certificateAttendance(d, [u], COHORT, NOW)).cases[u];
  return { plan, mine, board, tracker, cert, planner: loaded.input.students.find((s) => s.userId === u)! };
}

describe("one count of cases", () => {
  it("Today, My cases, the admin board, the tracker, the certificate and the planner say the same", async () => {
    const s = await everyScreen(db(), U);
    expect(s.plan.cases).toMatchObject({ done: 4, required: 10, remaining: 6, offline: 1 });
    expect([s.mine.done, s.board.cases.done, s.tracker.cases.done, s.cert?.done, s.planner.done]).toEqual([4, 4, 4, 4, 4]);
    expect([s.mine.total, s.board.cases.required, s.tracker.cases.total, s.cert?.needed]).toEqual([10, 10, 10, 10]);
  });

  it("only extra cases set: every screen asks for them", async () => {
    const s = await everyScreen(db(), sid(1));
    expect([s.plan.cases.required, s.mine.total, s.board.cases.required, s.cert?.needed]).toEqual([3, 3, 3, 3]);
  });

  it("a case marked not done lowers the count everywhere, and back", async () => {
    const d = db();
    const owner = { id: ADMIN, role: "admin" };
    await correctCase(d, owner, "r2", { void: true, reason: "Not seen" }, NOW);
    let s = await everyScreen(d, U);
    expect([s.plan.cases.done, s.mine.done, s.board.cases.done]).toEqual([3, 3, 3]);
    await correctCase(d, owner, "r2", { void: false }, NOW);
    s = await everyScreen(d, U);
    expect([s.plan.cases.done, s.mine.done, s.board.cases.done]).toEqual([4, 4, 4]);
  });
});

describe("one answer to what is still to send, by day", () => {
  it("the student's plan, the admin board and the reminder email agree; an accepted day asks for nothing", async () => {
    const d = db();
    await correctCaseLog(d, { id: ADMIN, role: "admin" }, "a", { cases: 4, reason: "Four" }, NOW);
    const { plan, board, tracker } = await everyScreen(d, U);
    expect(plan.papers).toEqual({ due: 1, overdue: 1, changes: 0 });
    expect(tracker.visits.due).toBe(1);
    expect(board.papers).toEqual({ due: 1, overdue: 1, toReview: 1 });
    const b = await loadBundle(d, COHORT, undefined, { now: NOW });
    expect(attentionCounts(b, d.tables.clinic_case_records as never, d.tables.clinic_case_papers as never, [U, sid(1)], TODAY)).toEqual(new Map([[U, { count: 2, late: true }]]));
  });
});

describe("one time of day", () => {
  it("moved to an evening team: the student's plan, the admin board and the clinic pages say evening; the answer stays as it was", async () => {
    const d = db();
    Object.assign(d.tables.clinic_opd_students.find((r) => r.user_id === U)!, { shift: "morning" });
    d.tables.clinic_opd_prefs.push({ user_id: U, cohort_id: COHORT, batch: "evening" });
    d.tables.clinic_team_members.push({ cohort_id: COHORT, user_id: U, team_id: "t1" });
    const s = await everyScreen(d, U);
    expect([s.plan.shift, s.board.shift, s.tracker.batch]).toEqual(["evening", "evening", "evening"]);
    expect(d.tables.clinic_opd_students.find((r) => r.user_id === U)!.shift).toBe("morning");
  });
});
