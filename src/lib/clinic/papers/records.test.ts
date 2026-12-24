import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { casesDoneOf } from "../case-count";
import { addOfflineCases, catchUpRecords, correctCase, correctCaseLog, LOG_VOID, planRecordSync, staffCan, stepMissing } from "./records";
import { submitCaseLog } from "../student";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const STUDENT = "11111111-1111-4111-8111-111111111111";
const ADMIN = "22222222-2222-4222-8222-222222222222";
const VIEW = "99999999-9999-4999-8999-999999999999";
const A1 = "a5a5a5a5-0000-4000-8000-000000000001";
/** Monday 16 Nov 2026, 10:00 in India. */
const NOW = Date.parse("2026-11-16T04:30:00Z");

function db(missing: string[] = [], over: Record<string, Record<string, unknown>[]> = {}) {
  return makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2" }],
      cohort_members: [{ cohort_id: COHORT, user_id: STUDENT, added_at: "2026-11-01T00:00:00Z" }],
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7, doc_grace_days: 2, offline_doc_days: 14 }],
      clinic_opd_assignments: [{ id: A1, cohort_id: COHORT, user_id: STUDENT, date: "2026-11-13", batch: "morning", state: "published" }],
      clinic_case_logs: [],
      clinic_case_records: [],
      clinic_case_papers: [],
      clinic_opd_events: [],
      staff_permissions: [],
      ...over,
    },
    missing,
    { clinic_case_records: [["assignment_id", "slot"]], clinic_case_logs: [["assignment_id"]] },
  );
}

const live = (d: ReturnType<typeof db>) => (d.tables.clinic_case_records as { completion: string }[]).filter((r) => r.completion !== "void");

describe("planRecordSync", () => {
  it("adds missing slots, voids the last ones beyond the count, keeps papered ones and admin voids", () => {
    const recs = [
      { id: "r1", slot: 1, completion: "completed" as const, void_reason: null },
      { id: "r2", slot: 2, completion: "void" as const, void_reason: LOG_VOID },
      { id: "r3", slot: 3, completion: "void" as const, void_reason: "Admin said so" },
      { id: "r4", slot: 4, completion: "completed" as const, void_reason: null },
      { id: "r5", slot: 5, completion: "completed" as const, void_reason: null },
    ];
    const p = planRecordSync(recs, new Set(["r5"]), 3);
    expect(p).toEqual({ insert: [], restore: ["r2"], void: [], blocked: ["r5"] });
    // r1, r2 and one more make 3; asked for 2, the last ones go.
    expect(planRecordSync(recs, new Set(), 2)).toEqual({ insert: [], restore: ["r2"], void: ["r4", "r5"], blocked: [] });
    // One of two marked not done and the count lowered to 1: the other stays.
    expect(planRecordSync([{ id: "a", slot: 1, completion: "void", void_reason: "Not seen" }, { id: "b", slot: 2, completion: "completed", void_reason: null }], new Set(), 1)).toEqual({ insert: [], restore: [], void: [], blocked: [] });
    expect(planRecordSync([], new Set(), 2).insert).toEqual([1, 2]);
  });
});

describe("submitCaseLog writes case records", () => {
  it("makes one record per stated case, due two days after the visit, and a repeat makes no duplicates", async () => {
    const d = db();
    const v = await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 3 }, NOW);
    // It waits for the admin: nothing counts yet.
    expect(v.log).toBeFalsy();
    expect(d.tables.clinic_case_logs).toHaveLength(0);
    expect(v.caseIds).toHaveLength(3);
    expect(v.papersDue).toBe(3);
    expect(live(d)).toHaveLength(3);
    expect(d.tables.clinic_case_records[0]).toMatchObject({ source: "opd", slot: 1, case_date: "2026-11-13", paper_due_on: "2026-11-15" });
    await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 3 }, NOW);
    expect(d.tables.clinic_case_records).toHaveLength(3);
  });

  it("lowering the count voids the extra cases; raising it again counts them again", async () => {
    const d = db();
    await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 3 }, NOW);
    await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 1 }, NOW);
    expect(live(d)).toHaveLength(1);
    const v = await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 2 }, NOW);
    expect(live(d)).toHaveLength(2);
    expect(d.tables.clinic_case_records).toHaveLength(3);
    expect(v.caseIds).toHaveLength(2);
  });

  it("refuses to lower the count below a case that has a paper", async () => {
    const d = db();
    const v = await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 2 }, NOW);
    d.tables.clinic_case_papers.push({ id: "p1", case_id: v.caseIds![1], status: "submitted", kind: "case" });
    await expect(submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 1 }, NOW)).rejects.toMatchObject({ code: "conflict" });
    expect(live(d)).toHaveLength(2);
  });

  it("works exactly as before when the papers step is not pasted", async () => {
    const d = db(["clinic_case_records", "clinic_case_papers"]);
    const v = await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 2 }, NOW);
    expect(v.state).toBe("done");
    expect(v.caseIds).toBeUndefined();
    expect(d.tables.clinic_case_logs).toHaveLength(1);
  });
});

describe("offline cases and corrections (admins only)", () => {
  it("the Super Admin adds offline cases; they count in the quota at once", async () => {
    const d = db();
    const r = await addOfflineCases(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, userId: STUDENT, count: 2, verified: true }, NOW);
    expect(r.ids).toHaveLength(2);
    expect(d.tables.clinic_case_records[0]).toMatchObject({ source: "offline", completion: "verified", paper_due_on: "2026-11-30", case_date: "2026-11-16" });
    expect(d.tables.clinic_opd_events).toHaveLength(1);
    expect(casesDoneOf([], d.tables.clinic_case_records as never)).toBe(2);
  });

  it("a View Admin needs the opd.cases permission; a student never", async () => {
    const d = db();
    const body = { cohortId: COHORT, userId: STUDENT, count: 1 };
    await expect(addOfflineCases(d, { id: VIEW, role: "view_admin" }, body, NOW)).rejects.toMatchObject({ code: "forbidden" });
    await expect(addOfflineCases(d, { id: STUDENT, role: "student" }, body, NOW)).rejects.toMatchObject({ code: "forbidden" });
    d.tables.staff_permissions.push({ user_id: VIEW, permission: "opd.cases", cohort_id: null });
    expect(await staffCan(d, { id: VIEW, role: "view_admin" }, "opd.cases", COHORT)).toBe(true);
    expect(await staffCan(d, { id: VIEW, role: "view_admin" }, "opd.papers.review", COHORT)).toBe(false);
    await expect(addOfflineCases(d, { id: VIEW, role: "view_admin" }, body, NOW)).resolves.toBeTruthy();
  });

  it("void needs a reason, then counts no more; a completed cohort is view only", async () => {
    const d = db();
    const { ids } = await addOfflineCases(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, userId: STUDENT, count: 1 }, NOW);
    await expect(correctCase(d, { id: ADMIN, role: "admin" }, ids[0], { void: true }, NOW)).rejects.toMatchObject({ code: "bad_request" });
    const r = await correctCase(d, { id: ADMIN, role: "admin" }, ids[0], { void: true, reason: "Entered twice" }, NOW);
    expect(r.completion).toBe("void");
    (d.tables.cohorts[0] as Record<string, unknown>).completed_at = "2026-11-15T00:00:00Z";
    await expect(addOfflineCases(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, userId: STUDENT, count: 1 }, NOW)).rejects.toMatchObject({ code: "conflict" });
  });

  it("an admin corrects a stated count; the records follow", async () => {
    const d = db();
    await submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 1 }, NOW);
    await correctCaseLog(d, { id: ADMIN, role: "admin" }, A1, { cases: 3, reason: "Took three, typed one" }, NOW);
    expect(live(d)).toHaveLength(3);
    expect(d.tables.clinic_case_logs[0]).toMatchObject({ cases: 3, source: "admin", corrected_by: ADMIN });
  });

  it("admin writes answer 503 before the step", async () => {
    const d = db(["clinic_case_records"]);
    await expect(addOfflineCases(d, { id: ADMIN, role: "admin" }, { cohortId: COHORT, userId: STUDENT, count: 1 }, NOW)).rejects.toMatchObject({ code: "unavailable" });
  });
});

describe("completed and test cohorts", () => {
  it("a completed cohort refuses a case log in plain words", async () => {
    const d = db();
    (d.tables.cohorts[0] as Record<string, unknown>).completed_at = "2026-11-15T00:00:00Z";
    await expect(submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 2 }, NOW)).rejects.toMatchObject({ code: "conflict", message: expect.stringMatching(/^Your batch has ended/) });
    expect(d.tables.clinic_case_logs).toHaveLength(0);
    // Reopened later: allowed again.
    (d.tables.cohorts[0] as Record<string, unknown>).reopened_at = "2026-11-16T00:00:00Z";
    await expect(submitCaseLog(d, STUDENT, { assignmentId: A1, cases: 2 }, NOW)).resolves.toBeTruthy();
  });

  it("the catch-up leaves completed and test cohorts alone", async () => {
    const log = { id: "l1", assignment_id: A1, cohort_id: COHORT, user_id: STUDENT, date: "2026-11-13", cases: 2, absent: false };
    const done = db([], { clinic_case_logs: [log], cohorts: [{ id: COHORT, name: "Cohort 2", completed_at: "2026-11-15T00:00:00Z" }] });
    expect((await catchUpRecords(done, null, NOW)).added).toBe(0);
    const test = db([], { clinic_case_logs: [log], cohorts: [{ id: COHORT, name: "Cohort 2", is_test: true }] });
    expect((await catchUpRecords(test, null, NOW)).added).toBe(0);
  });
});

describe("catch-up", () => {
  it("gives existing logs their records once, with no due date", async () => {
    const d = db([], { clinic_case_logs: [{ id: "l1", assignment_id: A1, cohort_id: COHORT, user_id: STUDENT, date: "2026-11-13", cases: 2, absent: false }] });
    const r = await catchUpRecords(d, null, NOW);
    expect(r.added).toBe(2);
    expect(d.tables.clinic_case_records[0]).toMatchObject({ paper_due_on: null, slot: 1 });
    expect((await catchUpRecords(d, null, NOW)).added).toBe(0);
    expect(d.tables.clinic_case_records).toHaveLength(2);
  });

  it("is quiet before the step", async () => {
    expect((await catchUpRecords(db(["clinic_case_records"]), null, NOW)).note).toMatch(/not switched on/);
    expect(stepMissing({ code: "PGRST205", message: "Could not find the table 'public.clinic_case_papers' in the schema cache" })).toBe(true);
  });
});
