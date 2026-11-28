import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The module test (the certificate counts it): the page sends its questions
 * without answers, and the grader is limited, needs a full account, and sends
 * the answers back only after the picks are in.
 */
const h = vi.hoisted(() => ({
  uid: "student-1" as string | null,
  fullAsked: [] as unknown[],
  limited: false,
  limits: [] as string[],
  rows: new Map<string, unknown>(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/active", () => ({
  activeUserId: async (opts?: unknown) => (h.fullAsked.push(opts), h.uid),
}));
vi.mock("@/lib/rate-limit", () => ({
  rateLimitWrite: async (key: string) => (h.limits.push(key), !h.limited),
  rateLimit: async () => true,
  rateLimitResult: async () => "allowed",
}));
vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: true, map: new Map() }), recordHistory: async () => true }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => undefined }));
vi.mock("next/server", () => ({ after: () => undefined }));
vi.mock("@/lib/supabase/server", () => {
  const client = () => ({
    from: () => ({
      select: () => ({ eq: (_c: string, id: string) => ({ maybeSingle: async () => ({ data: h.rows.has(id) ? { state: h.rows.get(id) } : null, error: null }) }) }),
      upsert: async (row: { user_id: string; state: unknown }) => (h.rows.set(row.user_id, row.state), { error: null }),
    }),
  });
  return { createAdminClient: client, createClient: async () => client() };
});

import { MODULES } from "@/lib/study";
import { testSection } from "@/lib/study/plan";
import { splitSection } from "@/lib/study/chunk";
import { mcqKey, withoutAnswers } from "@/lib/study/test-grade";
import { submitModuleTest } from "./actions";

const mod = MODULES.find((m) => testSection(m) && splitSection(testSection(m)!).mcq.length > 1)!;
const mcq = splitSection(testSection(mod)!).mcq;
const allRight = Object.fromEntries(mcq.map((q) => [mcqKey(mod.id, q), q.answer]));

beforeEach(() => {
  h.uid = "student-1";
  h.fullAsked = [];
  h.limited = false;
  h.limits = [];
  h.rows.clear();
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
});

describe("module test questions for the browser", () => {
  it("carry no answer and no explanation, and keep the same keys", () => {
    const out = withoutAnswers(mcq);
    expect(out).toHaveLength(mcq.length);
    for (const [k, q] of out.entries()) {
      expect(q.answer).toBe(-1);
      expect(q.options.includes(q.options[q.answer])).toBe(false);
      expect("why" in q).toBe(false);
      expect(mcqKey(mod.id, q)).toBe(mcqKey(mod.id, mcq[k]));
    }
    expect(JSON.stringify(out)).not.toMatch(/"why"/);
  });
});

describe("submitModuleTest", () => {
  it("needs a full account (activeUserId full) and refuses without one", async () => {
    h.uid = null;
    expect(await submitModuleTest(mod.id, allRight)).toEqual({ ok: false });
    expect(h.fullAsked).toContainEqual({ full: true });
    expect(h.rows.size).toBe(0);
  });

  it("is limited per student (grade:<id>, 30) and stores nothing when over the limit", async () => {
    h.limited = true;
    const r = await submitModuleTest(mod.id, allRight);
    expect(r).toEqual({ ok: false, limited: true });
    expect(h.limits).toEqual(["grade:student-1"]);
    expect(h.rows.size).toBe(0);
  });

  it("grades on the server and returns the review only with the result", async () => {
    const first = mcq[0];
    const r = await submitModuleTest(mod.id, { [mcqKey(mod.id, first)]: first.answer });
    expect(r.ok).toBe(true);
    expect(r.right).toBe(1);
    expect(r.total).toBe(mcq.length);
    expect(r.review).toHaveLength(mcq.length);
    expect(r.review![0]).toMatchObject({ key: mcqKey(mod.id, first), answer: first.answer, correct: true });
    expect(r.review!.filter((q) => q.correct)).toHaveLength(1);
  });

  it("refuses odd input before counting a sitting", async () => {
    expect((await submitModuleTest("nope", allRight)).ok).toBe(false);
    expect((await submitModuleTest(mod.id, [] as unknown as Record<string, number>)).ok).toBe(false);
    expect(h.limits).toEqual([]);
  });
});
