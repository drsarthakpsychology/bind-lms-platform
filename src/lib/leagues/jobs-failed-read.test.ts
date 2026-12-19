import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

/**
 * The weekly league job saves numbers for good. When a read it depends on
 * does not finish, it must save nothing built on that read: no percentile
 * from a missing board, no week closed or points saved on missing points.
 */
const h = vi.hoisted(() => ({
  db: null as unknown,
  standing: null as null | Error,
  pointsFail: false,
  students: [] as { id: string; publicName: string; cohortIds: string[] }[],
  sent: [] as { title: string; html: string }[],
  strict: [] as unknown[],
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/db/all-rows", () => ({ allRows: async () => ({ data: [], error: null }) }));
vi.mock("@/lib/standing/board", () => ({
  loadStandingFresh: async () => {
    if (h.standing) throw h.standing;
    return { rows: [{ userId: "a", points: 900 }, { userId: "b", points: 100 }, { userId: "c", points: 500 }] };
  },
}));
vi.mock("@/lib/notify/send", () => ({
  batchIdFor: (s: string) => s,
  sendNotifications: async (m: { title: string; html: string }) => {
    h.sent.push({ title: m.title, html: m.html });
    return { error: null, created: 1 };
  },
}));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => ({ awarded: 0 }), ensureBadgeCatalog: async () => ({ added: 0, error: null }) }));
vi.mock("@/lib/achievements/merit", () => ({ issueMeritCertificate: async () => ({}), meritAchievement: async () => ({}) }));
vi.mock("./data", () => ({
  loadStudents: async () => h.students,
  loadWeekRows: async () => ({ rows: [{ week: "w", user_id: "a", tier: 1, group_no: 1, points: 5, final_rank: null, result: null }], ready: true }),
  closeRows: () => [{ userId: "a", tier: 1, points: 0, rank: 1, result: "stayed", nextTier: 1 }],
  leagueGroups: async () => ({ week: "w", persisted: true, closed: new Map(), groups: h.students.map((s) => ({ userId: s.id, tier: 1, groupNo: 1 })) }),
  pointsBetween: async (_a: unknown, _f: string, _t: string, _only: unknown, opts: unknown) => {
    h.strict.push(opts);
    if (h.pointsFail) throw Object.assign(new Error("league points: the learn_events read failed (TimeoutError)"), { dbUnreachable: true });
    return new Map([["a", { total: 30 }], ["b", { total: 20 }], ["c", { total: 10 }]]);
  },
}));

import { runStandingJob } from "./jobs";

const THURSDAY = new Date("2026-12-17T13:30:00Z");
const MONDAY = new Date("2026-12-14T13:30:00Z");
const saved = (db: TestDb, table: string) => db.log.filter((l) => l.table === table).flatMap((l) => l.payload as Record<string, unknown>[]);

beforeEach(() => {
  h.db = makeTestDb({});
  h.standing = null;
  h.pointsFail = false;
  h.sent = [];
  h.strict = [];
  h.students = ["a", "b", "c"].map((id) => ({ id, publicName: `Student ${id}`, cohortIds: [] }));
});

describe("weekly league job", () => {
  it("saves each student's percentile when the board was read", async () => {
    const report = await runStandingJob(THURSDAY);
    expect(report.errors).toEqual([]);
    const snaps = saved(h.db as TestDb, "standing_snapshots");
    expect(snaps.map((s) => [s.user_id, s.percentile])).toEqual([["a", 99], ["b", 50], ["c", 0]].map(([id]) => [id, snaps.find((s) => s.user_id === id)!.percentile]));
    expect(snaps.find((s) => s.user_id === "a")!.percentile).toBeGreaterThan(snaps.find((s) => s.user_id === "b")!.percentile as number);
    expect(h.sent.some((m) => /top|percentile/.test(m.html))).toBe(true);
  });

  it("saves no percentile, and sends none, when the board could not be read", async () => {
    h.standing = new Error("standing board: the totals read failed (TimeoutError)");
    const report = await runStandingJob(THURSDAY);
    expect(report.errors.join(" ")).toContain("standing board: the totals read failed");
    const snaps = saved(h.db as TestDb, "standing_snapshots");
    // Ranks and points are still saved; the percentile column is not touched at all.
    expect(snaps).toHaveLength(3);
    for (const s of snaps) expect("percentile" in s).toBe(false);
    expect(snaps.find((s) => s.user_id === "a")).toMatchObject({ league_rank: 1, points: 30 });
    // No student is told a place worked out from nothing.
    expect(h.sent.length).toBeGreaterThan(0);
    for (const m of h.sent) expect(m.html).not.toMatch(/only one on the board|percentile|in the top/);
  });

  it("saves nothing when the week's points could not be read", async () => {
    h.pointsFail = true;
    const report = await runStandingJob(THURSDAY);
    expect(report.errors.join(" ")).toMatch(/points: .*read failed/);
    expect(report.errors.join(" ")).toContain("stopped early");
    expect((h.db as TestDb).log).toEqual([]);
    expect(h.sent).toEqual([]);
    // The job asks for the strict read (throw, never zeros).
    expect(h.strict).toEqual([{ strict: true }]);
  });

  it("on a Monday, does not close last week or open this one when points could not be read", async () => {
    h.pointsFail = true;
    const report = await runStandingJob(MONDAY);
    expect(report.monday).toBe(true);
    expect(report.closed).toBe(0);
    expect(report.errors.join(" ")).toMatch(/close week: .*read failed/);
    expect((h.db as TestDb).log).toEqual([]);
  });

  it("saves nothing when no student could be read", async () => {
    h.students = [];
    const report = await runStandingJob(THURSDAY);
    expect(report.errors.join(" ")).toContain("students: none could be read");
    expect((h.db as TestDb).log).toEqual([]);
  });
});
