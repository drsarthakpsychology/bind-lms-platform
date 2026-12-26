import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { liveAttendance, manualMark } from "./admin";
import type { Db } from "./data";
import { ADMIN, COHORT, opdSettings, seedOpd, sid } from "./engine/server-testkit";
import { correctCaseLog } from "./papers/records";
import { getPapersFirst, setPapersFirst } from "./papers-first";
import { instant } from "./time";
import { bulkMark, giveFullAttendance, markAllOnTime, undoOpdMarks } from "./tracking-admin";
import { acceptVisit } from "./visit-cases";

const DAY = "2026-12-14";
const NOW = instant(DAY, "21:00");
const [A, B] = [sid(0), sid(1)];
const SES = "5e5e5e5e-0000-4000-8000-0000000000a1";
const boss = { id: ADMIN, role: "admin" };
type World = Db & { tables: Record<string, Record<string, unknown>[]>; log: { table: string; op: string }[]; unique: Record<string, string[][]> };

/** A sent papers for one case, B sent nothing. */
function world(on: boolean | undefined): World {
  const asg = (u: string) => ({ id: `day-${u}`, cohort_id: COHORT, user_id: u, date: DAY, batch: "evening", state: "published", kind: "regular" });
  const db = seedOpd({
    settings: opdSettings({ engine_mode: "off", ...(on === undefined ? {} : { opd_papers_first: on }) }),
    missing: ["clinic_opd_rounds", "clinic_online_marks"],
    extra: {
      clinic_sessions: [{ id: SES, title: "OPD evening", kind: "opd_evening", date: DAY, start_time: "17:00:00", end_time: "20:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: false, tracking_started_at: null }],
      clinic_opd_assignments: [asg(A), asg(B)],
      clinic_case_records: [{ id: "r1", cohort_id: COHORT, user_id: A, source: "opd", completion: "completed", assignment_id: `day-${A}`, slot: 1, case_date: DAY, created_at: "2026-12-14T15:00:00Z" }],
      clinic_case_papers: [{ id: "p1", cohort_id: COHORT, user_id: A, case_id: "r1", kind: "case", status: "submitted", version: 1, reviewer_id: null, reviewed_at: null, review_note: null }],
      clinic_attendance_removed: [],
      staff_permissions: [],
    },
  }) as unknown as World;
  db.unique.clinic_attendance = [["session_id", "user_id"]];
  return db;
}
const present = (db: World) => db.tables.clinic_attendance!.filter((m) => m.in_at).map((m) => m.user_id).sort();
const wrote = (db: World) => db.log.filter((l) => /attendance|case_logs/.test(l.table));

/** Every way by hand to make a student present for an OPD. */
const PATHS: Record<string, (db: World, u: string) => Promise<unknown>> = {
  "one, by hand": (db, u) => manualMark(db, SES, { userId: u, direction: "in" }, ADMIN, NOW),
  "Present": (db, u) => bulkMark(db, SES, { userIds: [u], action: "present" }, ADMIN, NOW),
  "In": (db, u) => bulkMark(db, SES, { userIds: [u], action: "in" }, ADMIN, NOW),
  "a count by hand with was there": (db, u) => correctCaseLog(db, boss, `day-${u}`, { cases: 2, present: true, reason: "Said so" }, NOW),
};

describe("OPD present needs accepted papers", () => {
  for (const [name, go] of Object.entries(PATHS)) {
    it(`${name}: refused in plain words while it is on, as before while it is off`, async () => {
      for (const off of [false, undefined]) {
        const db = world(off);
        await go(db, B);
        expect(present(db)).toEqual([B]);
      }
      const db = world(true);
      // Papers sent and not accepted are not enough.
      for (const u of name.startsWith("a count") ? [B] : [A, B]) await expect(go(db, u)).rejects.toMatchObject({ code: "conflict", message: expect.stringMatching(/Nothing was marked\. Student \d has no accepted case papers/), details: { reason: "papers_needed", userIds: [u] } });
      expect(wrote(db)).toEqual([]);
    });
  }

  it("everyone at once: nobody is marked when one has no papers", async () => {
    for (const go of [
      (db: World) => bulkMark(db, SES, { userIds: [A, B], action: "present" }, ADMIN, NOW),
      (db: World) => giveFullAttendance(db, SES, { scope: "expected" }, ADMIN, NOW),
      (db: World) => markAllOnTime(db, SES, { scope: "expected" }, ADMIN, NOW),
    ]) {
      const db = world(true);
      db.tables.clinic_attendance!.push({ id: "m", session_id: SES, user_id: A, in_at: new Date(NOW - 9e6).toISOString(), out_at: null, in_method: "manual", out_method: null, note: null, marked_by: ADMIN, updated_at: new Date(NOW).toISOString(), on_time: false });
      const was = { ...db.tables.clinic_attendance![0] };
      await expect(go(db)).rejects.toMatchObject({ details: { userIds: [B] } });
      expect(db.tables.clinic_attendance).toEqual([was]);
      expect(wrote(db)).toEqual([]);
    }
  });

  it("Accept marks present as always, and after it the mark by hand works too", async () => {
    const db = world(true);
    await acceptVisit(db, boss, "p1", NOW, async () => 1, 1);
    expect(present(db)).toEqual([A]);
    db.tables.clinic_attendance = [];
    await bulkMark(db, SES, { userIds: [A], action: "present" }, ADMIN, NOW);
    expect(present(db)).toEqual([A]);
  });

  it("0 cases chosen: present in one step, or with Present afterwards; no case counts", async () => {
    let db = world(true);
    await correctCaseLog(db, boss, `day-${B}`, { cases: 0, present: true, reason: "No patient that day" }, NOW);
    expect(present(db)).toEqual([B]);
    expect(db.tables.clinic_attendance![0]).toMatchObject({ note: "0 cases that day" });
    expect(db.tables.clinic_case_logs).toMatchObject([{ cases: 0, absent: false }]);
    db = world(true);
    await correctCaseLog(db, boss, `day-${B}`, { cases: 0, reason: "No patient that day" }, NOW);
    expect(present(db)).toEqual([]);
    await bulkMark(db, SES, { userIds: [B], action: "present" }, ADMIN, NOW);
    expect(present(db)).toEqual([B]);
  });

  it("absent, its undo and a mark already there are not touched by it", async () => {
    const db = world(false);
    await bulkMark(db, SES, { userIds: [B], action: "present" }, ADMIN, NOW);
    db.tables.clinic_opd_settings![0]!.opd_papers_first = true;
    const r = await bulkMark(db, SES, { userIds: [B], action: "absent" }, ADMIN, NOW + 1000);
    expect(present(db)).toEqual([]);
    await undoOpdMarks(db, SES, r.undoId!, ADMIN, NOW + 2000);
    expect(present(db)).toEqual([B]);
    expect((await liveAttendance(db, SES, NOW)).counts.in).toBe(1);
  });

  it("the switch: off at first, kept per batch, and not ready before the database step", async () => {
    const db = world(undefined);
    expect(await getPapersFirst(db, COHORT)).toEqual({ cohortId: COHORT, ready: true, on: false });
    expect(await setPapersFirst(db, { cohortId: COHORT, on: true }, ADMIN, NOW)).toMatchObject({ on: true });
    expect(db.tables.clinic_opd_settings).toHaveLength(1);
    expect(await getPapersFirst(db, COHORT)).toMatchObject({ on: true });
    const none = { data: null, error: { code: "42703", message: "column clinic_opd_settings.opd_papers_first does not exist" } };
    const from = db.from.bind(db);
    const q = { select: () => q, eq: () => q, maybeSingle: async () => none, upsert: async () => none, in: async () => ({ data: [], error: null }) };
    const old = { ...db, from: (t: string) => (t === "clinic_opd_settings" ? q : from(t)) } as unknown as Db;
    expect(await getPapersFirst(old, COHORT)).toMatchObject({ ready: false, on: false });
    await expect(setPapersFirst(old, { cohortId: COHORT, on: true }, ADMIN, NOW)).rejects.toMatchObject({ code: "unavailable" });
  });
});
