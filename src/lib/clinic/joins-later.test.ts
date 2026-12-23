import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { collectDue } from "@/lib/reminders/run";
import { liveRows, trackers } from "./admin";
import { certStandings } from "./certificate-attendance";
import { balanceOf, cohortStudents, loadBundle, mySessions, myVisits, summaryOf, type Db } from "./data";

/** A student added today who starts on a later day: nothing before that day is asked, missed or used. */
const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const HERE = "11111111-1111-4111-8111-111111111111";
const AHEAD = "22222222-2222-4222-8222-222222222222";
/** Wednesday 23 Dec 2026, 12:00 in India. */
const NOW = Date.parse("2026-12-23T06:30:00Z");
const session = (id: string, date: string, kind = "class") => ({ id, cohort_ids: [COHORT], slot_id: null, date, start_time: "09:00:00", end_time: "11:00:00", kind, title: "Case discussion", place: null, online_url: null, compulsory: true, status: "scheduled", note: null });
const opd = (id: string, user_id: string, date: string) => ({ id, user_id, cohort_id: COHORT, date, batch: "morning", state: "published" });

function world(added: string) {
  return makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", status: "active", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [HERE, AHEAD].map((id, i) => ({ id, name: ["Asha Rao", "Neha Shah"][i], role: "student", email: `${i}@example.com`, status: "active" })),
      cohort_members: [{ cohort_id: COHORT, user_id: HERE, added_at: "2026-11-01T00:00:00Z" }, { cohort_id: COHORT, user_id: AHEAD, added_at: added }],
      clinic_sessions: [session("s1", "2026-12-21"), session("s2", "2026-12-22"), session("today", "2026-12-23"), session("s3", "2026-12-24"), session("o1", "2026-12-20", "opd_morning")],
      clinic_attendance: [],
      clinic_opd_assignments: [opd("a1", AHEAD, "2026-12-20"), opd("a2", HERE, "2026-12-20"), opd("a3", AHEAD, "2026-12-28")],
      clinic_leave_allowances: [HERE, AHEAD].map((user_id) => ({ user_id, cohort_id: COHORT, allowance: 2 })),
      clinic_opd_settings: [{ cohort_id: COHORT, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
    },
    ["clinic_opd_rounds"],
  ) as unknown as Db;
}
const TOMORROW = "2026-12-23T18:30:00.000Z";

describe("added today, starts tomorrow", () => {
  it("no missed days, absences, OPD days or leaves used before the first day", async () => {
    const b = await loadBundle(world(TOMORROW), COHORT, undefined, { now: NOW });
    const past = b.sessions.filter((s) => s.date <= "2026-12-23");
    expect(summaryOf(mySessions(b, HERE, past, NOW))).toMatchObject({ absent: 3, percent: 0 });
    expect(summaryOf(mySessions(b, AHEAD, past, NOW))).toMatchObject({ absent: 0, required: 0, percent: null });
    expect(myVisits(b, AHEAD, "2026-12-23").map((v) => v.date)).toEqual(["2026-12-28"]);
    expect(balanceOf(b, AHEAD)).toMatchObject({ used: 0, left: 2 });
    const own = await loadBundle(world(TOMORROW), COHORT, AHEAD, { now: NOW });
    expect(summaryOf(mySessions(own, AHEAD, past, NOW)).absent).toBe(0);
  });

  it("is not expected on the attendance list before the first day, and is from that day on", async () => {
    const db = world(TOMORROW);
    const [b, people] = [await loadBundle(db, COHORT, undefined, { now: NOW }), await cohortStudents(db, COHORT)];
    const list = (id: string) => liveRows(b, b.sessionById.get(id)!, people, NOW);
    expect(list("s2").rows.map((r) => r.userId)).toEqual([HERE]);
    expect(list("s2").counts.expected).toBe(1);
    expect(list("s3").rows.map((r) => r.userId).sort()).toEqual([HERE, AHEAD]);
  });

  it("gets no reminder, and nothing counts against the certificate", async () => {
    const due = (await collectDue(world(TOMORROW), NOW)).due.map((r) => r.userId);
    expect(due).not.toContain(AHEAD);
    expect((await certStandings(world(TOMORROW), [AHEAD], NOW)).get(AHEAD)).toMatchObject({ attendance: null });
    expect((await trackers(world(TOMORROW), COHORT, NOW)).rows.find((r) => r.userId === AHEAD)!.attendance.absent).toBe(0);
  });

  it("a mark that is already there still counts, and someone with a picked first day misses only their own days", async () => {
    const db = world("2026-12-21T18:30:00.000Z");
    (db as unknown as { tables: Record<string, object[]> }).tables.clinic_attendance = [{ id: "m1", session_id: "s1", user_id: AHEAD, in_at: "2026-12-21T03:30:00Z", out_at: "2026-12-21T05:30:00Z", in_method: "manual", out_method: "manual", note: null, marked_by: null, updated_at: null }];
    const b = await loadBundle(db, COHORT, undefined, { now: NOW });
    const past = b.sessions.filter((s) => s.date <= "2026-12-23");
    // Came on the 21st (marked), missed the 22nd and today.
    expect(summaryOf(mySessions(b, AHEAD, past, NOW))).toMatchObject({ present: 1, absent: 2 });
  });

  it("a current student with no picked day keeps every absence, whenever their account was added", async () => {
    const db = world("2026-12-22T05:00:00.000Z");
    const [b, people] = [await loadBundle(db, COHORT, undefined, { now: NOW }), await cohortStudents(db, COHORT)];
    const past = b.sessions.filter((s) => s.date <= "2026-12-23");
    expect(summaryOf(mySessions(b, AHEAD, past, NOW))).toEqual(summaryOf(mySessions(b, HERE, past, NOW)));
    expect(myVisits(b, AHEAD, "2026-12-23").map((v) => v.date)).toEqual(["2026-12-20", "2026-12-28"]);
    expect(liveRows(b, b.sessionById.get("s1")!, people, NOW).counts.expected).toBe(2);
  });

  it("an OPD day before the first day stays when it has a mark or a sent paper", async () => {
    const mark = { id: "m1", session_id: "o1", user_id: AHEAD, in_at: "2026-12-20T03:30:00Z", out_at: null, in_method: "manual", out_method: null, note: null, marked_by: null, updated_at: null };
    for (const extra of [{ clinic_attendance: [mark] }, { clinic_attendance: [{ ...mark, in_at: null }] }]) {
      const db = world(TOMORROW);
      Object.assign((db as unknown as { tables: Record<string, object[]> }).tables, extra);
      expect(myVisits(await loadBundle(db, COHORT, undefined, { now: NOW }), AHEAD, "2026-12-23").map((v) => v.date)).toEqual(["2026-12-20", "2026-12-28"]);
    }
    const b = await loadBundle(world(TOMORROW), COHORT, undefined, { now: NOW });
    expect(myVisits({ ...b, sentVisits: new Map([["a1", "waiting"]]) }, AHEAD, "2026-12-23").map((v) => v.date)).toEqual(["2026-12-20", "2026-12-28"]);
  });
});
