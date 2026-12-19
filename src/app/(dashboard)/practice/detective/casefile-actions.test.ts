import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({
  rows: new Map<string, unknown>(),
  down: false,
  pay: vi.fn(async () => 0),
  record: vi.fn(async () => true),
}));
vi.mock("@/lib/games/server", () => ({ currentPlayer: async () => ({ id: "u1" }) }));
vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: true, map: new Map() }), record: h.record, requestRng: () => Math.random }));
vi.mock("@/lib/games-sims/server/results", () => ({ payXpOnce: h.pay }));
vi.mock("@/lib/games-sims/server/run-steps", () => {
  const key = (...p: string[]) => p.join("|");
  return {
    oncePerStep: async (u: string, g: string, r: string, s: string, make: () => unknown) => {
      const k = key(u, g, r, s);
      if (h.rows.has(k)) return { result: h.rows.get(k), fresh: false };
      const result = await make();
      h.rows.set(k, result);
      return { result, fresh: true };
    },
    claimStep: async (u: string, g: string, r: string, s: string, v: unknown) => {
      if (h.down) return null;
      const k = key(u, g, r, s);
      if (h.rows.has(k)) return { result: h.rows.get(k), fresh: false };
      h.rows.set(k, v);
      return { result: v, fresh: true };
    },
    storedStep: async (u: string, g: string, r: string, s: string) => (h.down ? null : h.rows.get(key(u, g, r, s))),
  };
});

import { sign } from "@/lib/games/token";
import { CASE_FILES } from "@/lib/learn/casefiles";
import { CF_TTL_MS, startToken } from "@/lib/learn/casefiles/engine";
import { closeCaseFile, openCaseDoc, submitCaseFile } from "./casefile-actions";

const f = CASE_FILES[0];

beforeEach(() => {
  h.rows.clear();
  h.down = false;
  h.pay.mockReset().mockResolvedValue(0);
  h.record.mockClear();
});

describe("case file actions", () => {
  it("refuses an open when the run's memory can't be reached", async () => {
    h.down = true;
    expect(await openCaseDoc(sign(startToken("u1", "r1", f)), f.docs[0].id)).toEqual({ ok: false, error: "This case did not load. Check your internet and try again." });
    h.down = false;
    expect((await openCaseDoc(sign(startToken("u1", "r1", f)), f.docs[0].id)).ok).toBe(true);
  });

  it("refuses a run older than twelve hours, and an old token without an issue time only for opening", async () => {
    const stale = sign(startToken("u1", "r2", f, Date.now() - CF_TTL_MS - 60_000));
    const expired = { ok: false, error: "This case file has expired. Open a new one." };
    expect(await openCaseDoc(stale, f.docs[0].id)).toEqual(expired);
    expect(await closeCaseFile(stale)).toEqual(expired);
    const old = { u: "u1", run: "r3", id: f.id, o: [], c: 0 };
    expect(await openCaseDoc(sign(old), f.docs[0].id)).toEqual(expired);
    expect((await closeCaseFile(sign(old))).ok).toBe(true);
    expect((await submitCaseFile(sign({ ...old, c: 1 }), f.options[0].id, [], [])).ok).toBe(true);
  });

  it("the first graded submit of a run is final, even when it paid nothing", async () => {
    const closed = sign({ ...startToken("u1", "r4", f), c: 1 });
    const wrong = f.options.find((o) => o.id !== f.answer)?.id ?? f.options[0].id;
    const first = await submitCaseFile(closed, wrong, [], []);
    expect(first.ok).toBe(true);
    expect(h.pay).toHaveBeenCalledTimes(1);
    expect(h.record).toHaveBeenCalledTimes(1);
    // A resubmit with the right answer: the same result back, no payout, no more history.
    h.pay.mockResolvedValue(50);
    const again = await submitCaseFile(closed, f.answer, [], []);
    expect(again).toEqual(first);
    expect(h.pay).toHaveBeenCalledTimes(1);
    expect(h.record).toHaveBeenCalledTimes(1);
  });
});
