import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 0 }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: () => ({}) }) }));

import type { TestDb } from "@/lib/app-api/test-db";
import { ApiFail } from "@/lib/app-api/respond";
import { ADMIN, COHORT, seedOpd, sid, withApply } from "./server-testkit";
import { ENGINE_MODE, engineModeOf, markOpdDirty, refuseInEngineMode, withoutLogged } from "./guard";
import { generate, moveAssignment, publishPlan, setBatch } from "../admin";
import { openRound } from "../rounds";
import { syncSchedule, updateSchedule } from "../teams";
import { decideChange } from "../change-requests";
import { instant } from "../time";

const NOW = instant("2026-12-14", "09:00");
type Row = Record<string, unknown>;
let db: TestDb;
const T = () => db.tables as Record<string, Row[]>;

const refusal = async (p: Promise<unknown>) => {
  try {
    await p;
    return null;
  } catch (e) {
    return e instanceof ApiFail ? e.message : String(e);
  }
};

const OLD_STEP_COLUMNS = ["cohort_id", "seats", "cases_per_visit", "start_date", "end_date", "late_minutes", "holidays", "freeze_days"];

describe("the engine guard", () => {
  beforeEach(() => {
    db = seedOpd({ extra: { clinic_teams: [], clinic_opd_rounds: [], clinic_opd_round_prefs: [], clinic_day_requests: [] } });
  });

  it("reads the mode, and off before the SQL (no column) or with no settings", async () => {
    expect(await engineModeOf(db, COHORT)).toBe("auto");
    T().clinic_opd_settings![0]!.engine_mode = "off";
    expect(await engineModeOf(db, COHORT)).toBe("off");
    for (const k of Object.keys(T().clinic_opd_settings![0]!)) if (!OLD_STEP_COLUMNS.includes(k)) delete T().clinic_opd_settings![0]![k];
    expect(await engineModeOf(db, COHORT)).toBe("off");
    expect(await engineModeOf(db, "c0c0c0c0-0000-4000-8000-00000000ffff")).toBe("off");
  });

  it("refuses the old schedule tools in a cohort the planner runs", async () => {
    expect(await refusal(refuseInEngineMode(db, COHORT))).toBe(ENGINE_MODE);
    expect(await refusal(generate(db as never, COHORT, ADMIN, NOW))).toBe(ENGINE_MODE);
    expect(await refusal(publishPlan(db as never, { cohortId: COHORT }, ADMIN, NOW))).toBe(ENGINE_MODE);
    expect(await refusal(setBatch(db as never, { cohortId: COHORT, userId: sid(0), batch: "morning" }, ADMIN, NOW))).toBe(ENGINE_MODE);
    expect(await refusal(updateSchedule(db as never, { cohortId: COHORT }, ADMIN, NOW))).toBe(ENGINE_MODE);
    expect(await refusal(openRound(db as never, { cohortId: COHORT, startDate: "2026-12-21", endDate: "2027-01-29", closesOn: "2026-12-18", closesTime: "21:00" } as never, ADMIN, NOW))).toBe(ENGINE_MODE);
    T().clinic_opd_assignments!.push({ id: "a1", cohort_id: COHORT, user_id: sid(0), date: "2026-12-21", batch: "morning", state: "published", source: "new" });
    expect(await refusal(moveAssignment(db as never, { assignmentId: "a1", date: "2026-12-22", batch: "morning" } as never, ADMIN, NOW))).toBe(ENGINE_MODE);
    // The automatic rotation quietly does nothing.
    expect(await syncSchedule(db as never, COHORT, ADMIN, NOW)).toEqual({ added: 0, removed: 0, moved: 0, notified: 0, newTeams: [] });
  });

  it("taking back an approved date or time-of-day request is refused too (it would write days directly)", async () => {
    const row = { id: "dr1", cohort_id: COHORT, user_id: sid(0), weekday: null, reason: null, status: "approved" as const, decided_by: ADMIN, decided_at: "2026-12-10T00:00:00Z", decision_note: null, created_at: "2026-12-09T00:00:00Z", kind: "date" as const, from_date: "2026-12-21", round_id: null };
    T().clinic_day_requests!.push({ ...row });
    for (const kind of ["date", "batch"] as const) {
      expect(await refusal(decideChange(db as never, { ...row, kind }, { decision: "reject", note: "Changed my mind", change: true } as never, ADMIN, NOW))).toBe(ENGINE_MODE);
    }
    expect(T().clinic_day_requests![0]!.status).toBe("approved");
    expect(T().clinic_opd_assignments!).toHaveLength(0);
  });

  it("lets the old tools work as before when the planner is off, or before the SQL", async () => {
    T().clinic_opd_settings![0]!.engine_mode = "off";
    expect(await refusal(refuseInEngineMode(db, COHORT))).toBeNull();
    expect(await refusal(generate(db as never, COHORT, ADMIN, NOW))).not.toBe(ENGINE_MODE);
    for (const k of Object.keys(T().clinic_opd_settings![0]!)) if (!OLD_STEP_COLUMNS.includes(k)) delete T().clinic_opd_settings![0]![k];
    expect(await refusal(refuseInEngineMode(db, COHORT))).toBeNull();
  });

  it("old deletes never take a day with a case log or counted cases", async () => {
    T().clinic_case_logs!.push({ id: "l1", assignment_id: "a1", user_id: sid(0), cohort_id: COHORT, cases: 2, absent: false });
    T().clinic_case_records!.push({ id: "r1", assignment_id: "a2", user_id: sid(0), cohort_id: COHORT, completion: "completed" }, { id: "r2", assignment_id: "a3", user_id: sid(0), cohort_id: COHORT, completion: "void" });
    expect(await withoutLogged(db, ["a1", "a2", "a3", "a4"])).toEqual(["a3", "a4"]);
    // Before the SQL (no case records table): logs still protect.
    db.missing.add("clinic_case_records");
    expect(await withoutLogged(db, ["a1", "a2"])).toEqual(["a2"]);
  });

  it("marks the cohort in one database step that adds the reason (two marks at once both count)", async () => {
    withApply(db, "2026-12-14");
    await Promise.all([markOpdDirty(db, COHORT, "leave", NOW), markOpdDirty(db, COHORT, "quota", NOW)]);
    const s = T().clinic_opd_settings![0]!;
    expect(s.dirty_reasons).toEqual(["leave", "quota"]);
    expect(s.dirty_at).toBeTruthy();
    // Nothing is read first: every call went to the database function.
    expect(db.log.filter((l) => l.table === "clinic_opd_settings")).toHaveLength(0);
    s.engine_mode = "off";
    s.dirty_at = null;
    expect(await markOpdDirty(db, COHORT, "leave", NOW)).toBe(false);
    expect(s.dirty_at).toBeNull();
  });

  it("before the marks function exists: one update with no read, the time only, reasons never written over", async () => {
    withApply(db, "2026-12-14", [], { marks: false });
    const s = T().clinic_opd_settings![0]!;
    s.dirty_reasons = ["leave"];
    expect(await markOpdDirty(db, COHORT, "quota", NOW)).toBe(true);
    expect(s.dirty_at).toBe(new Date(NOW).toISOString());
    expect(s.dirty_reasons).toEqual(["leave"]);
    s.engine_mode = "off";
    s.dirty_at = null;
    expect(await markOpdDirty(db, COHORT, "quota", NOW)).toBe(false);
    expect(s.dirty_at).toBeNull();
  });
});
