import { beforeEach, describe, expect, it, vi } from "vitest";

/** A tiny in-memory xp_ledger behind the admin client and awardXp. */
const h = vi.hoisted(() => {
  type Row = { user_id: string; source: string; ref: string | null; amount: number; created_at: string };
  const rows: Row[] = [];
  const state = { failRead: false };
  function from() {
    const f: Partial<Record<keyof Row, unknown>> = {};
    const q = {
      select: () => q,
      eq: (k: keyof Row, v: unknown) => ((f[k] = v), q),
      gte: () => q,
      limit: async () => (state.failRead ? { data: null, error: { message: "down" } } : { data: rows.filter((r) => Object.entries(f).every(([k, v]) => r[k as keyof Row] === v)), error: null }),
    };
    return q;
  }
  return { rows, state, from };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: h.from }) }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "none" }) }));
vi.mock("@/lib/learn/model/server", () => ({ recordAttempts: async () => undefined }));
vi.mock("@/lib/leagues/xp", () => ({
  awardXp: async (user_id: string, source: string, amount: number, ref?: string) => {
    if (h.rows.some((r) => r.user_id === user_id && r.source === source && r.ref === (ref ?? null))) return { ok: true, duplicate: true };
    h.rows.push({ user_id, source, amount, ref: ref ?? null, created_at: new Date().toISOString() });
    return { ok: true };
  },
}));

import { payXpOnce } from "./results";

beforeEach(() => {
  h.rows.length = 0;
  h.state.failRead = false;
});

describe("case file XP, once per case per student", () => {
  it("pays the first submit and nothing for the same closed case again", async () => {
    expect(await payXpOnce("u1", "casefile", 28, "cf-01")).toBe(28);
    expect(await payXpOnce("u1", "casefile", 30, "cf-01")).toBe(0);
    expect(await payXpOnce("u1", "casefile", 30, "cf-01")).toBe(0);
    expect(h.rows.filter((r) => r.ref === "casefile:cf-01")).toHaveLength(1);
  });
  it("still pays a different case, and the same case for another student", async () => {
    await payXpOnce("u1", "casefile", 20, "cf-01");
    expect(await payXpOnce("u1", "casefile", 20, "cf-02")).toBe(20);
    expect(await payXpOnce("u2", "casefile", 20, "cf-01")).toBe(20);
  });
  it("pays nothing when the ledger can't be read, so a fault never pays twice", async () => {
    h.state.failRead = true;
    expect(await payXpOnce("u1", "casefile", 20, "cf-03")).toBe(0);
  });
  it("pays nothing for zero or junk", async () => {
    expect(await payXpOnce("u1", "casefile", 0, "cf-04")).toBe(0);
    expect(await payXpOnce("u1", "casefile", Number.NaN, "cf-04")).toBe(0);
    expect(await payXpOnce("u1", "casefile", 20, "")).toBe(0);
  });
});
