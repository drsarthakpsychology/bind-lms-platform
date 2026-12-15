import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONDUCT_RULES } from "./conduct-rules";

/** The posting rules: shown until agreed, never a reason to refuse a post, and harmless before the SQL is pasted. */
const h = vi.hoisted(() => ({ row: null as null | Record<string, unknown>, error: null as null | { message: string }, updates: 0 }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => {
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  Object.assign(chain, {
    select: self,
    eq: self,
    is: async () => ({ error: h.error }),
    update: () => (h.updates++, chain),
    maybeSingle: async () => ({ data: h.row, error: h.error }),
  });
  return { createAdminClient: () => ({ from: () => chain }) };
});

import { acceptConduct, loadConduct } from "./conduct";

beforeEach(() => {
  h.row = null;
  h.error = null;
  h.updates = 0;
});

describe("posting rules", () => {
  it("are shown to a student who has not agreed, with the rules and the full code link", async () => {
    h.row = { conduct_accepted_at: null };
    const c = await loadConduct({ id: "s1", role: "student" });
    expect(c.accepted).toBe(false);
    expect(c.rules).toEqual([...CONDUCT_RULES]);
    expect(c.link).toBe("/policies/code-of-conduct");
  });

  it("are not shown once agreed, nor to admins", async () => {
    h.row = { conduct_accepted_at: "2026-12-15T10:00:00Z" };
    expect((await loadConduct({ id: "s1", role: "student" })).accepted).toBe(true);
    h.row = null;
    expect((await loadConduct({ id: "a1", role: "admin" })).accepted).toBe(true);
  });

  it("before the SQL is pasted: shown every time, and agreeing says not saved instead of failing", async () => {
    h.error = { message: 'column profiles.conduct_accepted_at does not exist' };
    expect((await loadConduct({ id: "s1", role: "student" })).accepted).toBe(false);
    expect(await acceptConduct("s1")).toEqual({ saved: false });
  });

  it("agreeing is stored once the SQL is pasted", async () => {
    expect(await acceptConduct("s1")).toEqual({ saved: true });
    expect(h.updates).toBe(1);
  });

  it("use plain words with no dashes", () => {
    for (const r of CONDUCT_RULES) expect(r).not.toMatch(/[–—]/);
  });
});
