import { describe, expect, it } from "vitest";
import { allRows, allRowsIn } from "./all-rows";

/** A table of `n` rows that, like the Supabase API, returns at most 1000 per request. */
function table(n: number, opts: { failAt?: number } = {}) {
  const rows = Array.from({ length: n }, (_, i) => ({ id: i, user_id: `u${i % 7}` }));
  const calls: { from: number; to: number; ids?: string[] }[] = [];
  const build = (ids?: string[]) => ({
    range: async (from: number, to: number) => {
      calls.push({ from, to, ids });
      if (opts.failAt !== undefined && from >= opts.failAt) return { data: null, error: { message: "boom" } };
      const src = ids ? rows.filter((r) => ids.includes(r.user_id)) : rows;
      return { data: src.slice(from, Math.min(to + 1, from + 1000)), error: null };
    },
  });
  return { rows, calls, build };
}

describe("allRows", () => {
  it("reads past the 1000-row cap, page by page", async () => {
    const t = table(2345);
    const r = await allRows(() => t.build());
    expect(r.error).toBeNull();
    expect(r.data?.length).toBe(2345);
    expect(t.calls.map((c) => c.from)).toEqual([0, 1000, 2000]);
  });
  it("one request when the rows fit in one page", async () => {
    const t = table(10);
    expect((await allRows(() => t.build())).data?.length).toBe(10);
    expect(t.calls.length).toBe(1);
  });
  it("exactly 1000 rows asks once more and stops on the empty page", async () => {
    const t = table(1000);
    expect((await allRows(() => t.build())).data?.length).toBe(1000);
    expect(t.calls.length).toBe(2);
  });
  it("a failed page gives the error, not a short list", async () => {
    const t = table(2500, { failAt: 1000 });
    const r = await allRows(() => t.build());
    expect(r.data).toBeNull();
    expect(r.error?.message).toBe("boom");
  });
  it("a thrown error becomes an error result", async () => {
    const r = await allRows(() => {
      throw new Error("no table");
    });
    expect(r).toEqual({ data: null, error: { message: "no table" } });
  });
});

describe("allRowsIn", () => {
  it("splits the ids into small batches and joins every row", async () => {
    const t = table(3000);
    const ids = ["u0", "u1", "u2", "u3", "u4", "u5", "u6", "u0"];
    const r = await allRowsIn(ids, (c) => t.build(c), 3);
    expect(r.data?.length).toBe(3000);
    // 7 distinct ids in batches of 3 = 3 batches.
    expect(new Set(t.calls.map((c) => c.ids?.join(","))).size).toBe(3);
  });
  it("no ids, no request", async () => {
    const t = table(5);
    expect(await allRowsIn([], (c) => t.build(c))).toEqual({ data: [], error: null });
    expect(t.calls.length).toBe(0);
  });
});
