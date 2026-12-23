import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

type Rows = Record<string, unknown>[];
const state: { rows: Rows; fail: boolean; throws: boolean; upserts: Rows } = { rows: [], fail: false, throws: false, upserts: [] };

function query() {
  const q: Record<string, unknown> = {};
  const self = () => q;
  for (const k of ["select", "eq", "in", "order"]) q[k] = vi.fn(self);
  q.limit = vi.fn(async () => (state.fail ? { data: null, error: { code: "42P01", message: "relation does not exist" } } : { data: state.rows, error: null }));
  q.then = (res: (v: unknown) => void) => res(state.fail ? { data: null, error: { code: "42P01" } } : { data: state.rows, error: null });
  q.upsert = vi.fn((rows: Rows | Record<string, unknown>, opts?: { ignoreDuplicates?: boolean }) => {
    const list = Array.isArray(rows) ? rows : [rows];
    const dup = Boolean(opts?.ignoreDuplicates) && list.every((r) => state.rows.some((x) => x.item === r.item));
    if (!dup) state.upserts.push(...list);
    const done = Promise.resolve({ error: state.fail ? { message: "x" } : null });
    return Object.assign(done, { select: vi.fn(async () => (state.fail ? { data: null, error: { code: "42P01", message: "x" } } : { data: dup ? [] : list.map((r) => ({ item: r.item })), error: null })) });
  });
  return q;
}

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => {
    if (state.throws) throw new Error("no service key");
    return { from: () => query() };
  },
}));

import { isWholeBook, loadHistory, order, plannedRows, record, recordFirst, recordHistory, recordStatus } from "./server";
import { seededRng } from "./order";

beforeEach(() => {
  state.rows = [];
  state.fail = false;
  state.throws = false;
  state.upserts = [];
});

describe("recordFirst", () => {
  it("inserts only when no row exists, and never replaces one", async () => {
    expect(await recordFirst("u1", "testing", "p:score", false)).toBe("inserted");
    expect(state.upserts).toHaveLength(1);
    state.rows = [{ item: "p:score" }];
    expect(await recordFirst("u1", "testing", "p:score", true)).toBe("exists");
    expect(state.upserts).toHaveLength(1);
  });

  it("reports a failed write", async () => {
    state.fail = true;
    expect(await recordFirst("u1", "testing", "p:score", true)).toBe("failed");
    state.fail = false;
    state.throws = true;
    expect(await recordFirst("u1", "testing", "p:score", true)).toBe("failed");
  });
});

describe("answer history server", () => {
  it("fails open when the table is missing", async () => {
    state.fail = true;
    expect((await loadHistory("u1", "rx")).ready).toBe(false);
    expect(await record("u1", "rx", "a", true)).toBe(false);
    const out = await order("u1", "rx", ["a", "b", "c"], { rng: seededRng(1) });
    expect([...out].sort()).toEqual(["a", "b", "c"]);
  });

  it("fails open when the database cannot be reached", async () => {
    state.throws = true;
    expect((await loadHistory("u1", "rx")).ready).toBe(false);
    expect(await record("u1", "rx", "a", false)).toBe(false);
  });

  it("orders by the stored rows", async () => {
    const t = new Date("2026-11-08T10:00:00Z");
    state.rows = [
      { item: "a", seen_count: 2, last_correct: true, last_seen_at: "2026-11-07T10:00:00Z", next_due: null },
      { item: "b", seen_count: 1, last_correct: false, last_seen_at: "2026-11-07T10:00:00Z", next_due: "2026-11-07T10:10:00Z" },
    ];
    expect(await order("u1", "rx", ["a", "b", "c"], { rng: seededRng(1), now: t })).toEqual(["c", "b", "a"]);
  });

  it("keeps the option picked for checkpoints and module tests only", async () => {
    await recordHistory("u1", "study-check", [{ item: "a", correct: false, pick: 2 }, { item: "b", correct: true }]);
    expect(state.upserts.map((r) => r.state)).toEqual([{ pick: 2 }, null]);
    state.upserts = [];
    await recordHistory("u1", "rx", [{ item: "a", correct: true, pick: 1 }]);
    expect(state.upserts[0]).not.toHaveProperty("state");
  });

  it("upserts one row per item with the last answer, counting up", async () => {
    state.rows = [{ item: "a", seen_count: 3, last_correct: false, last_seen_at: "2026-11-07T10:00:00Z", next_due: null }];
    expect(await recordHistory("u1", "rx", [{ item: "a", correct: false }, { item: "a", correct: true }, { item: "", correct: true }])).toBe(true);
    expect(state.upserts).toHaveLength(1);
    expect(state.upserts[0]).toMatchObject({ user_id: "u1", tool: "rx", item: "a", seen_count: 4, last_correct: true });
  });

  it("a whole history passed in gives the same rows without reading again; plannedRows matches what is written", async () => {
    const now = new Date("2026-11-08T10:00:00Z");
    state.rows = [{ item: "a", seen_count: 3, last_correct: false, last_seen_at: "2026-11-07T10:00:00Z", next_due: null }];
    const answers = [{ item: "a", correct: true }, { item: "b", correct: false }];
    expect(await recordHistory("u1", "rx", answers, now)).toBe(true);
    const plain = state.upserts.splice(0);
    const book = await loadHistory("u1", "rx");
    state.rows = []; // a fresh read would now see nothing, so equal rows prove the passed history was used
    expect(await recordHistory("u1", "rx", answers, now, { had: book })).toBe(true);
    expect(state.upserts).toEqual(plain);
    expect(plannedRows(book.map, answers, now).map((r) => r.seen)).toEqual([4, 1]);
    // A cut-off or failed read is not trusted: recordHistory reads for itself.
    expect(isWholeBook({ ready: false, map: new Map() })).toBe(false);
  });

  it("ignores unknown tools", async () => {
    expect(await record("u1", "nope" as never, "a", true)).toBe(false);
  });

  it("reports unavailable (not a plain failure) when the table is missing", async () => {
    state.fail = true;
    expect(await recordStatus("u1", "learn", "a", true)).toBe("unavailable");
    expect(await recordStatus("u1", "learn", "a", true, new Date(), "s1")).toBe("unavailable");
  });

  it("a retried save with the same client id is stored once, not counted twice", async () => {
    state.rows = [{ item: "a", seen_count: 3, last_correct: false, last_seen_at: "2026-11-07T10:00:00Z", next_due: null, client_id: "s1" }];
    expect(await recordStatus("u1", "learn", "a", true, new Date("2026-11-08T10:00:00Z"), "s1")).toBe("saved");
    expect(state.upserts).toHaveLength(0); // already stored: no re-write
  });

  it("a new save id for an item already answered still writes", async () => {
    state.rows = [{ item: "a", seen_count: 3, last_correct: false, last_seen_at: "2026-11-07T10:00:00Z", next_due: null, client_id: "s1" }];
    expect(await recordStatus("u1", "learn", "a", true, new Date("2026-11-08T10:00:00Z"), "s2")).toBe("saved");
    expect(state.upserts).toHaveLength(1);
  });
});
