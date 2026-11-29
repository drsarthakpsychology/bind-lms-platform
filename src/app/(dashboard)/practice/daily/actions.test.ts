import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The daily case on the server: practice XP is paid once per case into the
 * ledger, and a move played from a stale copy of the row is refused instead
 * of overwriting a move saved in between.
 */

type R = Record<string, unknown>;
const h = vi.hoisted(() => {
  const state = { rows: [] as R[], awards: [] as { source: string; amount: number; ref?: string }[], beforeWrite: null as null | (() => void) };
  return { state };
});

/** A small in-memory stand-in for the daily_case_results table (only what actions.ts uses). */
function table() {
  const s = h.state;
  const filters: ((r: R) => boolean)[] = [];
  let op: "select" | "update" | "insert" = "select";
  let patch: R = {};
  let one = false;
  const run = () => {
    if (op === "insert") {
      s.beforeWrite?.();
      const dup = s.rows.some((r) => r.user_id === patch.user_id && r.mode === patch.mode && r.day === patch.day && r.case_id === patch.case_id);
      if (dup) return { data: null, error: { code: "23505", message: "duplicate" } };
      s.rows.push({ id: `r${s.rows.length}`, ...patch });
      return { data: null, error: null };
    }
    if (op === "update") {
      s.beforeWrite?.();
      const hit = s.rows.filter((r) => filters.every((f) => f(r)));
      for (const r of hit) Object.assign(r, patch);
      return { data: hit.map((r) => ({ id: r.id })), error: null };
    }
    const hit = s.rows.filter((r) => filters.every((f) => f(r))).map((r) => ({ ...r }));
    return { data: one ? (hit[0] ?? null) : hit, error: null };
  };
  const q = {
    select: () => q,
    eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
    neq: (k: string, v: unknown) => (filters.push((r) => r[k] !== v), q),
    is: (k: string, v: unknown) => (filters.push((r) => (r[k] ?? null) === v), q),
    like: () => q,
    in: () => q,
    order: () => q,
    limit: () => q,
    update: (p: R) => ((op = "update"), (patch = p), q),
    insert: (p: R) => ((op = "insert"), (patch = p), q),
    maybeSingle: () => ((one = true), q),
    then: (ok: (x: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(run()).then(ok, bad),
  };
  return q;
}

vi.mock("server-only", () => ({}));
vi.mock("@/lib/games/server", () => ({
  admin: () => ({ from: () => table() }),
  currentPlayer: async (o: { path: string }) => (o.path === "/practice" ? { id: "u1", admin: false } : null),
  cohortPeers: async () => null,
  isMissing: () => false,
}));
vi.mock("@/lib/hints/server", () => ({ hintStatus: async () => null, hintedItems: async () => new Map(), spendHint: async () => ({ ok: true }) }));
vi.mock("@/lib/leagues/xp", () => ({
  XP_SOURCES: { dailyCase: "daily_case:solved", dailyPractice: "daily_case:practice" },
  awardXp: async (_u: string, source: string, amount: number, ref?: string) => {
    const dup = h.state.awards.some((a) => a.source === source && a.ref === ref);
    if (dup) return { ok: true, duplicate: true };
    h.state.awards.push({ source, amount, ref });
    return { ok: true };
  },
}));
vi.mock("@/lib/ai-cases", () => ({ flagAiCase: vi.fn(), getAiPracticeCase: vi.fn(), loadAiCase: vi.fn() }));
// The clue game (cases without a work-up), so a single guess finishes a case.
vi.mock("@/lib/games/daily/cases", async (orig) => {
  const real = (await orig()) as { CASES: { id: string; workup?: unknown }[] };
  const CASES = real.CASES.map((x) => ({ ...x, workup: undefined }));
  return { ...real, CASES, caseById: (id: string) => CASES.find((x) => x.id === id) };
});
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => true }));
vi.mock("@/lib/ai/router", () => ({ availableProviders: () => [], isEnabled: () => false, PROVIDER_PRIORITY: { json: [] }, PROVIDERS: [] }));
vi.mock("@/lib/db/all-rows", () => ({ allRows: async (f: () => PromiseLike<unknown>) => f(), allRowsIn: async () => ({ data: [] }) }));

import { CASES } from "@/lib/games/daily/cases";
import { dailyPick } from "@/lib/games/daily/engine";
import { istToday } from "@/lib/learn/engine";
import { nextVersion, STALE_MOVE } from "@/lib/games/daily/save";
import { dailyMove } from "./actions";

const today = dailyPick(istToday(), CASES).id;
const c = CASES.find((x) => x.id !== today)!;

beforeEach(() => {
  h.state.rows = [];
  h.state.awards = [];
  h.state.beforeWrite = null;
});

describe("daily case practice XP", () => {
  it("is paid into the ledger once per case, never again on a replay", async () => {
    const first = await dailyMove({ mode: "practice", caseId: c.id, action: { t: "guess", dx: c.answer } });
    if (!first.ok) throw new Error(first.error);
    expect(first.justFinished).toBe(true);
    expect(first.xp).toBeGreaterThan(0);
    expect(first.xpSaved).toBe(true);
    expect(h.state.awards).toEqual([{ source: "daily_case:practice", amount: first.xp, ref: c.id }]);

    // The same finished case played again on a later day (a new row): no more XP.
    h.state.rows = [];
    const again = await dailyMove({ mode: "practice", caseId: c.id, action: { t: "guess", dx: c.answer } });
    if (!again.ok) throw new Error(again.error);
    expect(again.justFinished).toBe(true);
    expect(again.xp).toBe(0);
    expect(again.xpSaved).toBe(true);
    expect(h.state.awards).toHaveLength(1);
  });
});

describe("two moves at once on one case", () => {
  it("a move played from a stale row is refused, and the first move stays saved", async () => {
    const start = await dailyMove({ mode: "practice", caseId: c.id, action: { t: "clue" } });
    if (!start.ok) throw new Error(start.error);
    expect(h.state.rows).toHaveLength(1);
    const saved = h.state.rows[0]!;
    // Another move lands between this move's read and its write.
    h.state.beforeWrite = () => {
      h.state.beforeWrite = null;
      Object.assign(saved, { log: [...(saved.log as unknown[]), { t: "inv", i: 0 }], updated_at: nextVersion(saved.updated_at as string) });
    };
    const late = await dailyMove({ mode: "practice", caseId: c.id, action: { t: "guess", dx: c.answer } });
    expect(late).toEqual({ ok: false, error: STALE_MOVE, stale: true });
    expect((saved.log as { t: string }[]).map((a) => a.t)).toEqual(["clue", "inv"]);
    expect(h.state.awards).toHaveLength(0);
    // Reloading and trying again works.
    const retry = await dailyMove({ mode: "practice", caseId: c.id, action: { t: "guess", dx: c.answer } });
    expect(retry.ok).toBe(true);
  });

  it("two first moves on a new case: the second insert is refused", async () => {
    h.state.beforeWrite = () => {
      h.state.beforeWrite = null;
      h.state.rows.push({ id: "other", user_id: "u1", mode: "practice", day: istToday(), case_id: c.id, log: [{ t: "clue" }], hints: 0, status: "playing", updated_at: new Date().toISOString() });
    };
    expect(await dailyMove({ mode: "practice", caseId: c.id, action: { t: "clue" } })).toMatchObject({ ok: false, stale: true });
  });

  it("each save writes a later version than the one it replaces", () => {
    const t = Date.parse("2026-11-29T10:00:00.000Z");
    expect(nextVersion(null, t)).toBe("2026-11-29T10:00:00.000Z");
    expect(nextVersion("2026-11-29T09:00:00.000Z", t)).toBe("2026-11-29T10:00:00.000Z");
    expect(nextVersion("2026-11-29T10:00:00.000Z", t)).toBe("2026-11-29T10:00:00.001Z");
  });
});
