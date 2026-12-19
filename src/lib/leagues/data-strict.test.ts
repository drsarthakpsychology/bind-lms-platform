import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeDb } from "@/lib/test-mode/fake-db";

/**
 * Strict reads (the jobs that save results): a database that could not be
 * reached must throw. The soft answers (empty, zero points, "not there yet",
 * everyone in the first tier) are only for pages.
 */
const h = vi.hoisted(() => ({ cohortFail: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null }));
vi.mock("@/lib/standing/cohort-map", () => ({
  loadCohortMapSafe: async () => {
    if (h.cohortFail) throw Object.assign(new Error("cohort members read failed: TypeError: fetch failed"), { dbUnreachable: true });
    return new Map([["a", ["c1"]]]);
  },
}));

import { leagueGroups, loadStudents, loadWeekRows, pointsBetween, tiersFor, type Student } from "./data";
import { previousWeek } from "./week";

type Admin = Parameters<typeof loadWeekRows>[0];
const DROPPED = { message: "TypeError: fetch failed" };
const MISSING = { code: "42P01", message: 'relation "public.league_weeks" does not exist' };

/** A database where reads of the tables in `failing` answer that error. */
function dbWith(tables: Record<string, Record<string, unknown>[]>, failing: Record<string, { code?: string; message: string }> = {}): Admin {
  const db = fakeDb(tables);
  const broken = (error: { code?: string; message: string }) => {
    const q: Record<string, unknown> = new Proxy({}, { get: (_t, k) => (k === "then" ? (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error }).then(ok) : () => q) });
    return q;
  };
  return { ...db, from: (t: string) => (failing[t] ? broken(failing[t]) : db.from(t)) } as unknown as Admin;
}

const WEEK = "2026-12-14";
const PREV = previousWeek(WEEK);
// Last week was played in the third tier and has not been closed yet (the Monday run was missed).
const lastWeek = () => ["a", "b"].map((id) => ({ week: PREV, user_id: id, tier: 3, group_no: 1, points: 0, final_rank: null, result: null }));
const students = ["a", "b"].map((id) => ({ id, cohortIds: [] }) as unknown as Student);
const profiles = () => ["a", "b"].map((id) => ({ id, name: `Student ${id}`, email: `${id}@gmail.com`, role: "student", is_test: false, status: "active", block_reason: null }));

beforeEach(() => {
  h.cohortFail = false;
});

describe("league reads when the database cannot be reached", () => {
  it("loadWeekRows: soft says not ready, strict throws; a missing table is not ready either way", async () => {
    const down = dbWith({}, { league_weeks: DROPPED });
    expect(await loadWeekRows(down, WEEK)).toEqual({ rows: [], ready: false });
    await expect(loadWeekRows(down, WEEK, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
    expect(await loadWeekRows(dbWith({}, { league_weeks: MISSING }), WEEK, { strict: true })).toEqual({ rows: [], ready: false });
  });

  it("pointsBetween: soft counts the failed part as zero, strict throws", async () => {
    const down = dbWith({ learn_progress: [], xp_ledger: [], item_stats: [] }, { learn_events: DROPPED });
    expect((await pointsBetween(down, PREV, WEEK)).size).toBe(0);
    await expect(pointsBetween(down, PREV, WEEK, undefined, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
  });

  it("tiersFor and leagueGroups: strict never closes a missed week, or regroups, from a failed points read", async () => {
    const down = dbWith({ league_weeks: lastWeek(), learn_progress: [], xp_ledger: [], item_stats: [] }, { learn_events: DROPPED });
    await expect(tiersFor(down, WEEK, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
    await expect(leagueGroups(down, WEEK, students, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
    // The page (soft) still gets groups to show; it saves nothing.
    expect((await leagueGroups(down, WEEK, students)).groups).toHaveLength(2);
  });

  it("leagueGroups: strict throws when the week's own rows cannot be read (it would rebuild groups that exist)", async () => {
    const down = dbWith({}, { league_weeks: DROPPED });
    await expect(leagueGroups(down, WEEK, students, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
  });

  it("with the database up, strict gives the same answer as soft", async () => {
    const up = dbWith({ league_weeks: lastWeek(), learn_progress: [], xp_ledger: [], learn_events: [], item_stats: [] });
    const strict = await leagueGroups(up, WEEK, students, { strict: true });
    expect(strict).toEqual(await leagueGroups(up, WEEK, students));
    // Tiers come from last week (third tier, closed with no points), not the first-tier default of a failed read.
    expect(strict.groups.map((g) => g.tier)).toEqual([2, 2]);
  });

  it("loadStudents: a failed cohort read never widens a board; strict throws, soft leaves the cohort out", async () => {
    const up = dbWith({ profiles: profiles() });
    expect((await loadStudents(up)).find((s) => s.id === "a")?.cohortIds).toEqual(["c1"]);
    h.cohortFail = true;
    expect((await loadStudents(up)).map((s) => s.cohortIds)).toEqual([[], []]);
    await expect(loadStudents(up, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
    // The students themselves could not be read: strict throws instead of "no students".
    h.cohortFail = false;
    const down = dbWith({}, { profiles: DROPPED });
    expect(await loadStudents(down)).toEqual([]);
    await expect(loadStudents(down, { strict: true })).rejects.toMatchObject({ dbUnreachable: true });
  });
});
