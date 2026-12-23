import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyState } from "@/lib/learn/engine";
import { seededRng } from "@/lib/history/order";
import { allCards } from "./cards";

/** Revise today: what counts as due is what can be asked. */
const h = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/history/server", async () => {
  const { isHistoryTool } = await import("@/lib/history/order");
  void isHistoryTool;
  return { toHistoryRow: (r: Record<string, unknown>) => ({ item: String(r.item), seen: 1, ok: r.last_correct as boolean, at: 1, due: Number(r.due) || 1 }) };
});
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => {
      const q: Record<string, unknown> = {};
      let later = false;
      for (const k of ["select", "eq", "in", "not", "lte", "order"]) q[k] = () => q;
      q.gt = () => ((later = true), q);
      q.limit = async () => ({ data: later ? [] : h.rows, error: null });
      return q;
    },
  }),
}));
vi.mock("@/lib/prep/answers", () => ({ loadAnswers: async () => ({ ready: false, map: new Map() }) }));

import { dueCards, dueList } from "./due";

const row = (tool: string, item: string, ok = false) => ({ tool, item, last_correct: ok });
const due = () => dueList("u", emptyState(), Date.now());

beforeEach(() => void (h.rows = []));

describe("what is due", () => {
  it("a medicine missed as a whole set in the old game asks one of its steps", async () => {
    h.rows = [row("rx", "chain:lithium")];
    const list = await due();
    expect(list).toEqual([{ tool: "rx", item: "chain:lithium" }]);
    expect((await dueCards(list, 10, seededRng(1)))[0]).toMatchObject({ tool: "rx", parent: "chain:lithium" });
  });

  it("writing kept under the same tool, and a question that is gone, are not counted", async () => {
    const real = allCards().find((c) => c.tool === "mse-trainer")!;
    h.rows = [row("mse-trainer", "a-description-they-wrote"), row("blitz", "gone"), row("study-check", "no-such-module~cp1:abc"), row("mse-trainer", real.item)];
    const list = await due();
    expect(list).toEqual([{ tool: "mse-trainer", item: real.item }]);
    // The number on Practise and the round agree.
    expect(await dueCards(list, 10, seededRng(1))).toHaveLength(1);
  });

  it("missed ones come before reviews of right ones", async () => {
    const [a, b] = allCards().filter((c) => c.tool === "blitz");
    h.rows = [row("blitz", a!.item, true), row("blitz", b!.item)];
    expect((await due()).map((x) => x.item)).toEqual([b!.item, a!.item]);
  });
});
