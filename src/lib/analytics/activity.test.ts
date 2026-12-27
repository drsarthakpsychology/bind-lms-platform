import { beforeEach, describe, expect, it, vi } from "vitest";

/** What loadActivity asks the database for, and that the app's Activity shape still has real numbers. */
const h = vi.hoisted(() => ({ rpcs: [] as string[], selects: [] as { table: string; cols: string }[], rows: {} as Record<string, unknown[]> }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (f: unknown) => f }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ hiddenPeople: new Set() }) }));
vi.mock("@/lib/points/data", () => ({ pointsOfStudents: async () => (_u: string, st?: { streak: { count: number } } | null) => ({ week: 1, all: 2, streak: st?.streak.count ?? 0 }) }));
vi.mock("@/lib/supabase/server", () => {
  const list = (name: string) => {
    const q: Record<string, unknown> = {};
    for (const k of ["eq", "gte", "order"]) q[k] = () => q;
    q.range = async (a: number, b: number) => ({ data: (h.rows[name] ?? []).slice(a, b + 1), error: null });
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: h.rows[name] ?? [], error: null }).then(ok);
    return q;
  };
  return {
    createAdminClient: () => ({
      from: (table: string) => ({ select: (cols: string) => (h.selects.push({ table, cols }), list(table)) }),
      rpc: (fn: string) => (h.rpcs.push(fn), list(fn)),
    }),
  };
});

import { loadActivity, loadActivityShape } from "./activity";

beforeEach(() => {
  h.rpcs = [];
  h.selects = [];
  h.rows = {
    profiles: [{ id: "a", name: "Asha Rao", email: "a@school.in", status: "active", role: "student", is_test: false, block_reason: null }],
    activity_user_totals: [{ user_id: "a", seconds_all: 600, seconds_week: 120, active_days: 2, last_visit: "2026-12-20T00:00:00Z" }],
    activity_heat: [{ dow: 0, hour: 10, seconds: 120 }],
    activity_paths: [{ path: "/courses/c/lessons/l1", seconds: 60 }, { path: "/courses/c/lessons/l2", seconds: 60 }, { path: "/wall", seconds: 300 }],
  };
});

describe("activity", () => {
  it("the rows do not ask for the heat map, the time per page or the lecture titles", async () => {
    const a = await loadActivity();
    expect(a.rows[0]).toMatchObject({ id: "a", min7: 2, min30: 10, activeDays30: 2 });
    expect(h.rpcs).not.toContain("activity_heat");
    expect(h.rpcs).not.toContain("activity_paths");
    expect(h.selects.map((s) => s.table)).not.toContain("lessons");
  });

  it("reads only the parts of the saved progress it uses, every student past row 1000 included", async () => {
    h.rows.learn_progress = [
      ...Array.from({ length: 1100 }, (_, i) => ({ user_id: `x${i}` })),
      { user_id: "a", xp: 500, answered: 10, correct: 7, streak: { count: 4, best: 6, lastDay: "2026-12-20", freezes: 0 }, coach: { concepts: {}, confusions: {} }, history: { "2026-12-20": 30 } },
    ];
    const a = await loadActivity();
    expect(a.rows[0]).toMatchObject({ accuracy: 70, streak: 4 });
    expect(a.rows[0]!.level).not.toBe("None");
    const cols = h.selects.find((s) => s.table === "learn_progress")!.cols.split(",").map((c) => c.trim());
    expect(cols).toEqual(["user_id", ...["xp", "streak", "answered", "correct", "coach", "history"].map((k) => `${k}:state->${k}`)]);
  });

  it("the shape has minutes by weekday and hour, and all lectures as one place", async () => {
    const s = await loadActivityShape();
    expect(s.heat).toHaveLength(7);
    expect(s.heat.every((d) => d.length === 24)).toBe(true);
    expect(s.heat[0]![10]).toBe(2);
    expect(s.pages).toEqual([{ label: "Wall", min: 5 }, { label: "Lectures (watching)", min: 2 }]);
  });
});
