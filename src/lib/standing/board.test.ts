import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The standing board: one read shared between requests (about a minute),
 * keyed with nothing from the viewer, reading only the progress columns it
 * uses; each viewer still sees only their own cohort.
 */
const h = vi.hoisted(() => ({
  selects: [] as { table: string; cols: string }[],
  reads: 0,
  sharedMemo: new Map<string, unknown>(),
  keys: [] as unknown[],
  nextCache: true,
  learn: [] as Record<string, unknown>[],
  fail: {} as Record<string, { code?: string; message: string }>,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  unstable_cache: (fn: () => Promise<unknown>, key: string[], opts: { revalidate: number }) => {
    h.keys.push({ key, opts });
    return async () => {
      if (!h.nextCache) throw new Error("Invariant: incrementalCache missing in unstable_cache");
      const k = JSON.stringify(key);
      if (!h.sharedMemo.has(k)) h.sharedMemo.set(k, JSON.parse(JSON.stringify(await fn())));
      return h.sharedMemo.get(k);
    };
  },
}));
vi.mock("@/lib/standing/cohort-map", () => ({
  loadCohortMapStrict: async () => {
    if (h.fail.cohorts) throw Object.assign(new Error(`cohort members read failed: ${h.fail.cohorts.message}`), { dbUnreachable: true });
    return new Map([["a", ["c1"]], ["b", ["c1"]], ["c", ["c2"]]]);
  },
}));
// The paged read: every row, or (when a test says so) the error and no rows.
vi.mock("@/lib/db/counts", () => ({
  pageAllResult: async (build: () => Promise<{ data: unknown[] }>, opts: { label: string }) => {
    const error = h.fail[opts.label];
    return error ? { rows: null, error } : { rows: (await build()).data, error: null };
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      select: (cols: string) => {
        h.reads++;
        h.selects.push({ table, cols });
        const data =
          table === "profiles"
            ? ["a", "b", "c"].map((id) => ({ id, name: `Student ${id.toUpperCase()}`, email: `${id}@x.in`, role: "student", is_test: false, status: "active", block_reason: null }))
            : h.learn;
        const q = { eq: () => q, order: async () => ({ data, error: null }) };
        return q;
      },
    }),
    rpc: () => {
      h.reads++;
      return { order: async () => ({ data: [{ user_id: "a", platform_seconds: 7200, watched_seconds: 3600, lessons_done: 2 }], error: null }) };
    },
  }),
}));

import { istToday } from "@/lib/practice/streaks";
import { normalise } from "@/lib/learn/engine";
import { loadMyBoard, loadStanding, loadStandingFresh, resetStandingLastGood, STANDING_TTL_SECONDS } from "./board";

const today = istToday();
const fullState = (xp: number) => ({ xp, history: { [today]: 40, "2020-01-01": 500 }, streak: { count: 9 }, lessons: { l1: { stars: 3, best: 9, plays: 2 } }, srs: { s: { box: 2, due: today } } });

beforeEach(() => {
  h.selects = [];
  h.reads = 0;
  h.sharedMemo.clear();
  h.nextCache = true;
  h.fail = {};
  resetStandingLastGood();
  // The database answers the parts of the state the board asks for.
  h.learn = [
    { user_id: "a", xp: 10, state_xp: fullState(300).xp, history: fullState(300).history },
    { user_id: "b", xp: 20, state_xp: fullState(100).xp, history: fullState(100).history },
  ];
});

describe("standing board", () => {
  it("reads only the points and the day log of each student's progress", async () => {
    await loadStandingFresh();
    const learn = h.selects.find((s) => s.table === "learn_progress")!;
    expect(learn.cols).toBe("user_id, xp, state_xp:state->xp, history:state->history");
    expect(learn.cols.split(",").map((c) => c.trim())).not.toContain("state");
  });

  it("scores exactly as from the whole state", async () => {
    const { rows } = await loadStandingFresh();
    const a = rows.find((r) => r.userId === "a")!;
    const st = normalise(fullState(300));
    // Same points as the whole state gives, and only this week's day log counts.
    expect(st.xp).toBe(300);
    expect(a.weekXp).toBe(40);
    expect(a.points).toBeGreaterThan(rows.find((r) => r.userId === "b")!.points);
    expect(a).toMatchObject({ hours: 2, lectureHours: 1, lessonsDone: 2 });
    expect(rows.map((r) => r.userId).sort()).toEqual(["a", "b", "c"]);
  });

  it("one read serves every viewer for a minute, with a key that names no viewer", async () => {
    const forA = await loadMyBoard("a");
    const readsAfterFirst = h.reads;
    const forC = await loadMyBoard("c");
    expect(h.reads).toBe(readsAfterFirst);
    expect(h.keys).toEqual([{ key: ["standing-board-v1"], opts: expect.objectContaining({ revalidate: STANDING_TTL_SECONDS }) }]);
    // Each viewer still sees only their own cohort.
    expect(forA.rows.map((r) => r.userId).sort()).toEqual(["a", "b"]);
    expect(forC.rows.map((r) => r.userId)).toEqual(["c"]);
    expect(forC.me?.userId).toBe("c");
  });

  it("reads fresh when the shared cache is not there", async () => {
    h.nextCache = false;
    expect((await loadStanding()).rows).toHaveLength(3);
    expect(h.reads).toBeGreaterThan(0);
  });

  const TIMEOUT = { code: "", message: "TimeoutError: The operation was aborted due to timeout" };

  it.each([
    ["standing profiles", "profiles"],
    ["standing learn_progress", "learn progress"],
    ["standing_totals", "totals"],
    ["cohorts", "cohort members"],
  ])("a failed %s read throws: never an empty or zero board", async (label, part) => {
    h.fail = { [label]: TIMEOUT };
    await expect(loadStandingFresh()).rejects.toMatchObject({ name: "StandingReadError", standingRead: true, dbUnreachable: true, message: expect.stringContaining(part) });
  });

  it("a failed read is not stored in the shared copy, and is not asked for a second time", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    h.fail = { standing_totals: TIMEOUT };
    await expect(loadStanding()).rejects.toMatchObject({ standingRead: true });
    expect(h.sharedMemo.size).toBe(0);
    // One try of the board (the two reads that did go out here), not a second "fresh" one on top.
    expect(h.reads).toBe(2);
    // The database is back: the very next request gets the real board.
    h.fail = {};
    const { rows } = await loadStanding();
    expect(rows.find((r) => r.userId === "a")).toMatchObject({ hours: 2, lessonsDone: 2 });
    vi.restoreAllMocks();
  });

  it("shows the last good board while the database cannot be read", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const good = await loadMyBoard("a");
    expect(good.rows.map((r) => r.userId).sort()).toEqual(["a", "b"]);
    // The shared copy is gone (a new server copy, a cleared cache) and the database is down.
    h.sharedMemo.clear();
    h.fail = { "standing profiles": TIMEOUT };
    const during = await loadMyBoard("a");
    expect(during).toEqual(good);
    expect(during.me).toMatchObject({ hours: 2, lessonsDone: 2 });
    expect(warn).toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it("a totals function that was never created still gives a board (as before)", async () => {
    h.fail = { standing_totals: { code: "PGRST202", message: "Could not find the function public.standing_totals" } };
    const { rows } = await loadStandingFresh();
    expect(rows).toHaveLength(3);
    expect(rows.find((r) => r.userId === "a")).toMatchObject({ hours: 0, lessonsDone: 0 });
  });
});
