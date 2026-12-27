import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ reads: 0, rows: [] as unknown[], memo: new Map<string, unknown>(), cache: true }));
vi.mock("server-only", () => ({}));
// Like Next's: keyed by the arguments, JSON inside, and nothing kept when the read throws.
vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...a: unknown[]) => Promise<unknown>) => async (...a: unknown[]) => {
    if (!h.cache) throw new Error("Invariant: incrementalCache missing in unstable_cache");
    const k = JSON.stringify(a);
    if (!h.memo.has(k)) h.memo.set(k, JSON.parse(JSON.stringify(await fn(...a))));
    return h.memo.get(k);
  },
}));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    rpc: () => ({ range: async () => (h.reads++, { data: h.rows, error: null }) }),
  }),
}));

import { loadVisitTotals } from "./visit-totals";

const T = Date.parse("2026-12-28T10:00:00Z");
beforeEach(() => {
  h.reads = 0;
  h.memo.clear();
  h.cache = true;
  h.rows = [{ user_id: "a", seconds_all: 600, seconds_week: 60, active_days: 3, last_visit: "2026-12-28T09:59:00Z" }];
});

describe("shared visit totals", () => {
  it("one read serves everyone for a minute, and the next minute reads again", async () => {
    const one = await loadVisitTotals(T);
    expect(one.get("a")).toEqual({ seconds: 600, secondsWeek: 60, activeDays: 3, lastVisit: "2026-12-28T09:59:00Z" });
    expect(await loadVisitTotals(T + 59_000)).toEqual(one);
    expect(h.reads).toBe(1);
    await loadVisitTotals(T + 60_000);
    expect(h.reads).toBe(2);
  });
  it("an empty answer (a read that failed looks like one) is not kept", async () => {
    const good = h.rows;
    h.rows = [];
    expect((await loadVisitTotals(T)).size).toBe(0);
    expect(h.reads).toBe(1);
    h.rows = good;
    expect((await loadVisitTotals(T)).size).toBe(1);
  });
  it("reads fresh where there is no shared cache", async () => {
    h.cache = false;
    expect((await loadVisitTotals(T)).size).toBe(1);
  });
});
