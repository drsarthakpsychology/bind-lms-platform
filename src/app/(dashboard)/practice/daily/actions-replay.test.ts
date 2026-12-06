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
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => true }));
vi.mock("@/lib/ai/router", () => ({ availableProviders: () => [], isEnabled: () => false, PROVIDER_PRIORITY: { json: [] }, PROVIDERS: [] }));
vi.mock("@/lib/db/all-rows", () => ({ allRows: async (f: () => PromiseLike<unknown>) => f(), allRowsIn: async () => ({ data: [] }) }));

import { CASES } from "@/lib/games/daily/cases";
import { dailyPick } from "@/lib/games/daily/engine";
import { addDays, istToday } from "@/lib/learn/engine";
import { dailyMove, investigateList, type AnyAction } from "./actions";
import { costOf, testBudget } from "@/lib/games/daily/workup/investigate";
import { NO_MONEY } from "@/lib/games/daily/workup/refusal";

const today = dailyPick(istToday(), CASES);
const held = new Set(Array.from({ length: 14 }, (_, i) => dailyPick(addDays(istToday(), i + 1), CASES).id));
const c = CASES.find((x) => x.id !== today.id && !held.has(x.id) && !!x.workup?.ideal)!;

beforeEach(() => {
  h.state.rows = [];
  h.state.awards = [];
  h.state.beforeWrite = null;
});

/** Play moves one by one as the browser would, carrying the log. */
async function play(caseId: string, moves: AnyAction[]) {
  let log: AnyAction[] = [];
  let last = await dailyMove({ mode: "replay", caseId, log, format: "workup" });
  for (const action of moves) {
    last = await dailyMove({ mode: "replay", caseId, log, action, format: "workup" });
    if (!last.ok) return last;
    log = last.log;
  }
  return last;
}

describe("investigate any case", () => {
  it("replays a work-up to the end without saving a row or paying XP", async () => {
    const w = c.workup!;
    const res = await play(c.id, [
      { t: "w", k: "inv" },
      { t: "w", k: "next" },
      { t: "w", k: "ask", id: "complaint" },
      { t: "w", k: "next" },
      { t: "w", k: "ddx-snap", at: "h", ids: w.ideal!.ddx.h.ids, c: w.ideal!.ddx.h.conf },
      { t: "giveup" },
    ]);
    if (!res.ok) throw new Error(res.error);
    expect(res.justFinished).toBe(true);
    expect(res.xp).toBe(0);
    expect(res.xpSaved).toBe(false);
    expect(res.meta.stored).toBe(false);
    expect(res.workup?.investigation?.snaps).toHaveLength(1);
    expect(h.state.rows).toHaveLength(0);
    expect(h.state.awards).toHaveLength(0);
  });

  it("will not open today's case until it is finished as today's case", async () => {
    if (!today.workup) return;
    const res = await dailyMove({ mode: "replay", caseId: today.id, format: "workup" });
    expect(res.ok).toBe(false);
    h.state.rows.push({ id: "d", user_id: "u1", mode: "daily", day: istToday(), case_id: today.id, log: [], hints: 0, status: "solved", updated_at: new Date().toISOString() });
    expect((await dailyMove({ mode: "replay", caseId: today.id, format: "workup" })).ok).toBe(true);
    // Replaying it changed nothing about the daily row.
    expect(h.state.rows).toHaveLength(1);
  });

  it("holds back the daily cases of the next fortnight, and offers no hints", async () => {
    const soon = [...new Set(Array.from({ length: 14 }, (_, i) => dailyPick(addDays(istToday(), i + 1), CASES)))].filter((x) => x.id !== today.id && x.workup);
    const list = await investigateList();
    if (!list.ok) throw new Error(list.error);
    for (const x of soon) {
      expect(list.cases.some((y) => y.id === x.id), x.id).toBe(false);
      expect((await dailyMove({ mode: "replay", caseId: x.id, format: "workup" })).ok, x.id).toBe(false);
    }
    const open = list.cases[0];
    const start = await dailyMove({ mode: "replay", caseId: open.id, format: "workup" });
    if (!start.ok) throw new Error(start.error);
    expect(start.workup?.hints.next).toBeNull();
    expect((await dailyMove({ mode: "replay", caseId: open.id, log: [], action: { t: "hint" }, format: "workup" })).ok).toBe(false);
    // Hints slipped into the browser's log are dropped.
    const sneaky = await dailyMove({ mode: "replay", caseId: open.id, log: [{ t: "hint" }, { t: "hint" }], format: "workup" });
    if (!sneaky.ok) throw new Error(sneaky.error);
    expect(sneaky.workup?.hints.used).toBe(0);
  });

  it("lists cases by who and where, never by diagnosis, and leaves out today's", async () => {
    const res = await investigateList();
    if (!res.ok) throw new Error(res.error);
    expect(res.cases.length).toBeGreaterThan(50);
    expect(res.cases.some((x) => x.id === today.id)).toBe(false);
    const json = JSON.stringify(res.cases);
    expect(json).not.toContain('"answer"');
    expect(res.cases.filter((x) => x.guided).length).toBe(CASES.filter((x) => x.workup?.ideal && x.id !== today.id && !held.has(x.id)).length);
  });

  it("an older client's daily move gets no investigation layer and the same scoring", async () => {
    const p = CASES.find((x) => x.id !== today.id && !!x.workup)!;
    const res = await dailyMove({ mode: "practice", caseId: p.id, action: { t: "w", k: "next" }, format: "workup" });
    if (!res.ok) throw new Error(res.error);
    expect(res.workup?.investigation).toBeNull();
    expect(res.workup?.score.reasoning).toBeUndefined();
    expect(res.workup?.tests).toBeNull();
  });

  it("an over-budget test in an investigation says the money ran out, not that the picks are used", async () => {
    // A case with a rupee budget and a test that alone costs more than it.
    const pick = CASES.filter((x) => x.id !== today.id && !held.has(x.id) && x.workup && !x.workup.noBudget)
      .map((x) => ({ x, t: x.workup!.tests.find((t) => costOf(t).rs > testBudget(x.workup!)) }))
      .find((y) => y.t);
    expect(pick).toBeTruthy();
    if (!pick) return;
    const moves: AnyAction[] = [
      { t: "w", k: "next", inv: true },
      { t: "w", k: "next" },
      { t: "w", k: "ddx-snap", at: "h", ids: pick.x.workup!.ddx.pool.slice(0, 3), c: [6, 3, 1] },
      { t: "w", k: "exam", id: "mood" },
      { t: "w", k: "mse", ids: [] },
      { t: "w", k: "ddx-snap", at: "m", ids: pick.x.workup!.ddx.pool.slice(0, 3), c: [6, 3, 1] },
      { t: "w", k: "risk", lv: "low", i: 0 },
    ];
    const at4 = await play(pick.x.id, moves);
    if (!at4.ok) throw new Error(at4.error);
    expect(at4.workup?.stage).toBe(4);
    const res = await dailyMove({ mode: "replay", caseId: pick.x.id, log: at4.log, action: { t: "w", k: "test", id: pick.t!.id }, format: "workup" });
    expect(res).toEqual({ ok: false, error: NO_MONEY });
  });
});
