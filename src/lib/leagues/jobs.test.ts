import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import type { WeekPoints, Weeks } from "@/lib/points/rules";

/** The Monday note and the monthly rewards: nothing is told or given from a read that did not finish. */
const h = vi.hoisted(() => ({ db: null as unknown, weeks: new Map() as unknown, pointsFail: false, students: [] as { id: string; fullName: string; title: string | null; cohortIds: string[] }[], sent: [] as { title: string; html: string; userIds: string[] }[], merit: [] as string[] }));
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
  meritAchievement: async () => ({ id: "m", error: null }),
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
  it("first three of each running batch, the title for the first, nothing for an ended batch", async () => {
    h.weeks = weeks({ "2026-11-02": { a: 60, b: 80, old: 100 } });
    const r = await runMonthlyJob(new Date("2026-12-01T01:00:00Z"));
    expect(r).toMatchObject({ month: "2026-11-01", certificates: 2, titles: 1, errors: [] });
    expect(h.merit.sort()).toEqual(["a", "b"]);
    expect(h.sent.map((m) => [m.userIds[0], m.title])).toEqual([["b", "You came first in Nov 2026"]]);
    h.pointsFail = true;
    expect((await runMonthlyJob(new Date("2026-12-01T01:00:00Z"))).certificates).toBe(0);
  });
});
