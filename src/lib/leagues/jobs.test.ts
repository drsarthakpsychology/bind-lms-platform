import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import type { WeekPoints, Weeks } from "@/lib/points/rules";

/** The Monday note and the monthly rewards: nothing is told or given from a read that did not finish. */
const h = vi.hoisted(() => ({ db: null as unknown, weeks: new Map() as unknown, pointsFail: false, meritFail: false, students: [] as { id: string; fullName: string; title: string | null; cohortIds: string[] }[], sent: [] as { title: string; html: string; userIds: string[] }[], merit: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/notify/send", () => ({
  batchIdFor: (s: string) => s,
  sendNotifications: async (m: { title: string; html: string; userIds: string[] }) => {
    h.sent.push(m);
    return { error: null, created: 1 };
  },
}));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => ({ awarded: 0 }), ensureBadgeCatalog: async () => ({ added: 0, error: null }) }));
vi.mock("@/lib/achievements/merit", () => ({
  meritAchievement: async () => (h.meritFail ? { id: null, error: "timeout" } : { id: "m", error: null }),
  issueMeritCertificate: async (_a: unknown, _id: string, x: { userId: string }) => {
    h.merit.push(x.userId);
    return { issued: true, error: null };
  },
}));
vi.mock("@/lib/points/data", () => ({
  readPoints: async () => {
    if (h.pointsFail) throw new Error("points: the answers read failed (fetch failed)");
    return { weeks: h.weeks, ready: true };
  },
}));
vi.mock("@/lib/points/keep", () => ({ keepWeeklyPoints: async () => ({ ok: true, rows: 3 }) }));
vi.mock("./data", () => ({ loadStudents: async () => h.students }));

import { mondayNote, monthPoints, runMonthlyJob, runStandingJob } from "./jobs";

const wp = (total: number) => ({ total }) as WeekPoints;
const weeks = (x: Record<string, Record<string, number>>): Weeks => new Map(Object.entries(x).map(([w, p]) => [w, new Map(Object.entries(p).map(([u, n]) => [u, wp(n)]))]));
const student = (id: string, cohortIds = ["run"]) => ({ id, fullName: id, title: null, cohortIds });
const MONDAY = new Date("2026-12-14T13:30:00Z");

beforeEach(() => {
  h.db = makeTestDb({ cohorts: [{ id: "run", name: "Cohort 2", status: "active" }, { id: "end", name: "Cohort 1", status: "ended" }], profiles: ["a", "b", "c", "old"].map((id) => ({ id, name: id, email: `${id}@x.in` })) });
  h.weeks = weeks({ "2026-12-07": { a: 60, old: 90 }, "2026-11-30": { a: 40 } });
  h.pointsFail = false;
  h.meritFail = false;
  h.students = [student("a"), student("b"), student("old", ["end"])];
  h.sent = [];
  h.merit = [];
});

describe("the Monday note", () => {
  it("one short note to who had points last week, none to an ended batch or to someone with nothing", async () => {
    const r = await runStandingJob(MONDAY);
    expect(r).toMatchObject({ monday: true, notified: 1, kept: 3, errors: [] });
    expect(h.sent.map((m) => [m.userIds[0], m.title])).toEqual([["a", "Last week: 60 points"]]);
    expect(h.sent[0].html).toContain("20 more than the week before");
  });
  it("never says a place, and never says it went down", () => {
    expect(mondayNote(10, 60).body).toBe("Well done. A new week has started, and everyone is at zero.");
  });
  it("no note on a Thursday, and none when the points could not be read", async () => {
    await runStandingJob(new Date("2026-12-17T13:30:00Z"));
    h.pointsFail = true;
    const r = await runStandingJob(MONDAY);
    expect(r.errors.join(" ")).toContain("stopped early");
    expect(h.sent).toEqual([]);
  });
});

describe("the month", () => {
  it("a week belongs to the month its Monday is in", () => {
    expect([...monthPoints(weeks({ "2026-11-30": { a: 5 }, "2026-12-07": { a: 7 }, "2026-12-28": { a: 1 } }), "2026-12-01")]).toEqual([["a", 8]]);
  });
  const NOV_OVER = new Date("2026-12-07T00:30:00Z");
  const kept = () => (h.db as ReturnType<typeof makeTestDb>).tables.admin_settings ?? [];

  it("first three of each running batch, the title for the first, nothing for an ended batch", async () => {
    h.weeks = weeks({ "2026-11-02": { a: 60, b: 80, old: 100 } });
    const r = await runMonthlyJob(NOV_OVER);
    expect(r).toMatchObject({ month: "2026-11-01", certificates: 2, titles: 1, errors: [] });
    expect(r.skipped).toBeUndefined();
    expect(h.merit.sort()).toEqual(["a", "b"]);
    expect(h.sent.map((m) => [m.userIds[0], m.title])).toEqual([["b", "You came first in Nov 2026"]]);
  });
  it("points that cannot be read decide nothing and save nothing", async () => {
    h.pointsFail = true;
    const r = await runMonthlyJob(NOV_OVER);
    expect(r.certificates).toBe(0);
    expect(r.errors.join(" ")).toContain("stopped early");
    expect(kept()).toEqual([]);
  });
  it("December 2026 waits for its last week: nothing from 1 to 3 January, the winners on Monday 4 January, India time", async () => {
    h.weeks = weeks({ "2026-12-07": { a: 60 }, "2026-12-28": { b: 90 } });
    // The last one is Sunday 23:59 in India.
    for (const at of ["2027-01-01T00:30:00Z", "2027-01-02T00:30:00Z", "2027-01-03T00:30:00Z", "2027-01-03T18:29:00Z"]) {
      const r = await runMonthlyJob(new Date(at));
      expect(r).toMatchObject({ month: "2026-12-01", certificates: 0, titles: 0, errors: [] });
      expect(r.skipped).toContain("the last week of Dec 2026 is not over");
    }
    expect([kept(), h.merit, h.sent]).toEqual([[], [], []]);
    const r = await runMonthlyJob(new Date("2027-01-04T00:30:00Z"));
    expect(r).toMatchObject({ month: "2026-12-01", certificates: 2, titles: 1, errors: [] });
    expect(h.sent.map((m) => m.userIds[0])).toEqual(["b"]);
  });
  it("a second run changes nothing, also when the points have changed since", async () => {
    h.weeks = weeks({ "2026-11-02": { a: 60 } });
    await runMonthlyJob(NOV_OVER);
    const before = JSON.stringify(h.db);
    h.weeks = weeks({ "2026-11-02": { a: 60, b: 500 } });
    const again = await runMonthlyJob(new Date("2026-12-07T00:31:00Z"));
    expect(again).toMatchObject({ certificates: 0, titles: 0, errors: [], skipped: "Nov 2026 is already done" });
    await runMonthlyJob(new Date("2026-12-08T00:30:00Z"));
    expect(h.merit).toEqual(["a"]);
    expect(h.sent).toHaveLength(1);
    expect(JSON.stringify(h.db)).toBe(before);
  });
  it("a run that failed half way is finished with the winners it chose", async () => {
    h.weeks = weeks({ "2026-11-02": { a: 60 } });
    h.meritFail = true;
    expect((await runMonthlyJob(NOV_OVER)).errors).toEqual(["merit: timeout"]);
    h.meritFail = false;
    h.weeks = weeks({ "2026-11-02": { a: 60, b: 500 } });
    expect(await runMonthlyJob(new Date("2026-12-08T00:30:00Z"))).toMatchObject({ certificates: 1, errors: [] });
    expect(h.merit).toEqual(["a"]);
  });
  it("two runs at the same moment give one set", async () => {
    h.weeks = weeks({ "2026-11-02": { a: 60 } });
    (h.db as ReturnType<typeof makeTestDb>).unique = { admin_settings: [["key"]] };
    await Promise.all([runMonthlyJob(NOV_OVER), runMonthlyJob(NOV_OVER)]);
    expect(h.merit).toEqual(["a"]);
    expect(h.sent).toHaveLength(1);
  });
});
