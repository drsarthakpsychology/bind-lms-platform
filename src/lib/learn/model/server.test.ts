import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const h = vi.hoisted(() => ({
  prior: [] as unknown[],
  upserts: [] as { table: string; rows: { client_id?: string | null }[] }[],
  failTable: null as null | { table: string; error: { code?: string; message?: string } },
  rpc: null as null | (() => { error: null | { code?: string; message?: string } }),
  rpcCalls: [] as Record<string, unknown>[],
  writeError: null as null | { code?: string; message?: string },
  confusionsError: null as null | { code?: string; message?: string },
}));

vi.mock("@/lib/db/all-rows", () => ({
  allRows: async () => ({ data: [], error: null }),
  allRowsIn: async () => ({ data: [], error: null }),
}));

vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: false, map: new Map() }) }));

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    rpc: (_fn: string, args: Record<string, unknown>) => {
      h.rpcCalls.push(args);
      return Promise.resolve(h.rpc ? h.rpc() : { error: { code: "PGRST202", message: "no function" } });
    },
    from: (t: string) => {
      const q: Record<string, unknown> = {};
      q.select = () => q;
      q.eq = () => q;
      q.in = () => q;
      q.order = () => q;
      q.limit = () => q;
      // The only direct read of `skill_state` is the idempotency check; confusions
      // is the other direct read, which is where a transient/missing error shows.
      q.then = (ok: (v: unknown) => unknown) =>
        Promise.resolve(t === "skill_state" ? { data: h.prior, error: null } : h.confusionsError ? { data: null, error: h.confusionsError } : { data: [], error: null }).then(ok);
      q.upsert = (rows: unknown) => {
        const list = (Array.isArray(rows) ? rows : [rows]) as { client_id?: string | null }[];
        h.upserts.push({ table: t, rows: list });
        if (h.failTable?.table === t) return Promise.resolve({ error: h.failTable.error });
        return Promise.resolve(h.writeError ? { error: h.writeError } : { error: null });
      };
      return q;
    },
  }),
}));

import { recordAttempt, recordAttempts } from "./server";

const attempt = { skill: "depression:criteria", item: "q1", outcome: 1 };

beforeEach(() => {
  h.prior = [];
  h.upserts = [];
  h.writeError = null;
  h.failTable = null;
  h.rpc = null;
  h.rpcCalls = [];
  h.confusionsError = null;
});

describe("recordAttempts", () => {
  it("is saved and stamps the idempotency key when every write lands", async () => {
    expect(await recordAttempts("u1", [attempt], new Date(), "s1")).toBe("saved");
    const skill = h.upserts.find((u) => u.table === "skill_state");
    expect(skill?.rows[0]).toMatchObject({ user_id: "u1", skill: "depression:criteria", client_id: "s1" });
  });

  it("is retry when a model write fails for a passing reason", async () => {
    h.writeError = { message: "fetch failed" };
    expect(await recordAttempts("u1", [attempt], new Date())).toBe("retry");
  });

  it("is retry when the model read fails for a passing reason", async () => {
    h.confusionsError = { message: "fetch failed" };
    expect(await recordAttempts("u1", [attempt], new Date())).toBe("retry");
  });

  it("is unavailable (drop, don't retry) when the model tables are missing", async () => {
    h.confusionsError = { code: "PGRST205", message: "Could not find the table in the schema cache" };
    expect(await recordAttempts("u1", [attempt], new Date())).toBe("unavailable");
  });

  it("a retried save (same client id) is not applied twice", async () => {
    expect(await recordAttempts("u1", [attempt], new Date(), "s1")).toBe("saved");
    h.upserts = [];
    h.prior = [{ skill: "depression:criteria" }];
    expect(await recordAttempts("u1", [attempt], new Date(), "s1")).toBe("saved");
    expect(h.upserts).toEqual([]); // nothing written on the retry
  });

  it("a refused write is dropped, never sent again for ever", async () => {
    h.writeError = { code: "23514", message: "violates check constraint" };
    expect(await recordAttempts("u1", [attempt], new Date(), "s1")).toBe("unavailable");
  });

  it("a save that lost one part is not marked as stored", async () => {
    h.failTable = { table: "item_stats", error: { message: "fetch failed" } };
    expect(await recordAttempts("u1", [attempt], new Date(), "s1")).toBe("retry");
    expect(h.upserts.some((u) => u.table === "skill_state")).toBe(false);
  });

  it("stores everything in one call when the database function is there", async () => {
    h.rpc = () => ({ error: null });
    expect(await recordAttempts("u1", [attempt], new Date(), "s1")).toBe("saved");
    expect(h.upserts).toEqual([]);
    expect(h.rpcCalls[0]).toMatchObject({ p_user: "u1", p_client: "s1" });
    expect((h.rpcCalls[0].p_items as unknown[]).length).toBe(1);
  });

  it("recordAttempt wraps a single graded answer", async () => {
    expect(await recordAttempt("u1", attempt, new Date())).toBe("saved");
  });
});
