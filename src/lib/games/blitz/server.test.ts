import { beforeEach, describe, expect, it, vi } from "vitest";

/** One stored round, behaving like the table's conditional update. */
const h = vi.hoisted(() => ({ row: null as Record<string, unknown> | null, record: vi.fn(async () => {}) }));

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (f: () => unknown) => void f() }));
vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: false, map: new Map() }), record: h.record }));
vi.mock("@/lib/leagues/xp", () => ({ awardXp: vi.fn(), XP_SOURCES: {} }));
vi.mock("../token", () => ({ sign: (x: unknown) => JSON.stringify(x), verify: (x: string) => JSON.parse(x), secretSeed: () => 42 }));
vi.mock("../server", () => ({
  isMissing: () => false,
  cohortPeers: async () => null,
  namesFor: async () => new Map(),
  admin: () => ({
    from: () => ({
      insert: async (r: Record<string, unknown>) => {
        h.row = { ...r, finished_at: null };
        return { error: null };
      },
      update: (patch: Record<string, unknown>) => {
        const want: Record<string, unknown> = {};
        const q = {
          eq: (k: string, v: unknown) => ((want[k] = v), q),
          is: () => q,
          select: async () => {
            if (h.row?.answered !== want.answered) return { data: [], error: null };
            Object.assign(h.row!, patch);
            return { data: [{ id: 1 }], error: null };
          },
        };
        return q;
      },
      select: () => {
        const q = { eq: () => q, maybeSingle: async () => ({ data: h.row }) };
        return q;
      },
    }),
  }),
}));

import { BLITZ_MS, HOLD_RIGHT_MS } from "./engine";
import { blitzBank, questionAt } from "./questions";
import { answerRun, startRun } from "./server";

const T0 = 1_800_000_000_000;

describe("blitz round on the server", () => {
  beforeEach(() => {
    h.record.mockClear();
    vi.useFakeTimers();
    vi.setSystemTime(T0);
    return () => vi.useRealTimers();
  });
  const right = (n: number) => questionAt(42, n, blitzBank(true)).answer;

  it("stops the clock while the answer shows", async () => {
    const s = await startRun("u1", { pictures: true });
    if (!s.ok) throw new Error("start");
    vi.setSystemTime(T0 + 10_000);
    const a = await answerRun("u1", s.token, 0, right(0));
    expect(a).toMatchObject({ ok: true, right: true });
    if (a.ok) expect(a.msLeft).toBeGreaterThanOrEqual(BLITZ_MS - 10_000 + HOLD_RIGHT_MS);
    if (a.ok) expect(a.msLeft).toBeLessThanOrEqual(BLITZ_MS);
  });

  it("waits for the 3, 2, 1, so an answer in the last second still counts", async () => {
    const s = await startRun("u1", { pictures: true, lead: 2000 });
    if (!s.ok) throw new Error("start");
    vi.setSystemTime(T0 + 2000 + BLITZ_MS - 100);
    expect(await answerRun("u1", s.token, 0, right(0))).toMatchObject({ ok: true, right: true });
    const long = await startRun("u1", { pictures: true, lead: 9_000_000 });
    vi.setSystemTime(T0 + 3 * BLITZ_MS);
    if (long.ok) expect(await answerRun("u1", long.token, 0, 0)).toMatchObject({ ok: false, over: true });
  });

  it("gives the same result again when the reply was lost, and the first answer stands", async () => {
    const s = await startRun("u1", { pictures: true });
    if (!s.ok) throw new Error("start");
    vi.setSystemTime(T0 + 5000);
    const first = await answerRun("u1", s.token, 0, right(0));
    vi.setSystemTime(T0 + 8000);
    const again = await answerRun("u1", s.token, 0, right(0));
    expect(first.ok && again.ok && again.right).toBe(true);
    if (first.ok && again.ok) expect(again.state).toEqual(first.state);
    if (!again.ok) return;
    vi.setSystemTime(T0 + 12_000);
    const wrong = await answerRun("u1", again.token, 1, (right(1) + 1) % 2);
    expect(wrong).toMatchObject({ ok: true, right: false });
    vi.setSystemTime(T0 + 14_000);
    // The answer is known now: sending the right one with the old token changes nothing.
    expect(await answerRun("u1", again.token, 1, right(1))).toMatchObject({ ok: true, right: false });
    expect(h.record).toHaveBeenCalledTimes(2);
  });
});
