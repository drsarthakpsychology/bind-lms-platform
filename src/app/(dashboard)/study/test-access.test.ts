import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

/**
 * The module test (the certificate counts it): the page sends its questions
 * without answers, and the grader is limited, needs a full account, and sends
 * the answers back only after the picks are in.
 */
const h = vi.hoisted(() => ({
  uid: "student-1" as string | null,
  session: "unavailable",
  fullAsked: [] as unknown[],
  limited: false,
  limits: [] as string[],
  recorded: [] as { tool: string; answers: unknown[] }[],
  db: null as unknown as TestDb,
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/active", () => ({
  activeUserId: async (opts?: unknown) => (h.fullAsked.push(opts), h.uid),
}));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: h.session }) }));
vi.mock("@/lib/rate-limit", () => ({
  rateLimitWrite: async (key: string) => (h.limits.push(key), !h.limited),
  rateLimit: async () => true,
  rateLimitResult: async () => "allowed",
}));
vi.mock("@/lib/history/server", () => ({ loadHistory: async () => ({ ready: true, map: new Map() }), recordHistory: async (_u: string, tool: string, answers: unknown[]) => (h.recorded.push({ tool, answers }), true) }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => undefined }));
vi.mock("next/server", () => ({ after: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));

import { MODULES } from "@/lib/study";
import { testSection } from "@/lib/study/plan";
import { splitSection } from "@/lib/study/chunk";
import { mcqKey, withoutAnswers } from "@/lib/study/test-grade";
import { checkpointQuestions, checkpoints } from "@/lib/study/checkpoints";
import { submitCheckpoint, submitModuleTest } from "./actions";

const mod = MODULES.find((m) => testSection(m) && splitSection(testSection(m)!).mcq.length > 1)!;
const mcq = splitSection(testSection(mod)!).mcq;
const allRight = Object.fromEntries(mcq.map((q) => [mcqKey(mod.id, q), q.answer]));

beforeEach(() => {
  h.uid = "student-1";
  h.session = "unavailable";
  h.fullAsked = [];
  h.limited = false;
  h.limits = [];
  h.recorded = [];
  h.db = makeTestDb({ learn_progress: [], learn_events: [] });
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
    expect(h.db.tables.learn_progress.length).toBe(0);
  });

  it("says when the sign-in is gone or the access ended (module test and checkpoint)", async () => {
    h.uid = null;
    for (const [status, want] of [["unauthenticated", { signedOut: true }], ["session_replaced", { signedOut: true }], ["expired", { ended: true }], ["blocked", { ended: true }]] as const) {
      h.session = status;
      expect(await submitModuleTest(mod.id, allRight)).toEqual({ ok: false, ...want });
      expect(await submitCheckpoint(mod.id, 1, {})).toEqual({ ok: false, ...want });
    }
  });

  it("is limited per student (grade:<id>, 30) and stores nothing when over the limit", async () => {
    h.limited = true;
    const r = await submitModuleTest(mod.id, allRight);
    expect(r).toEqual({ ok: false, limited: true });
    expect(h.limits).toEqual(["grade:student-1"]);
    expect(h.db.tables.learn_progress.length).toBe(0);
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

  it("keeps one learn_events row per sitting, outside league answers, and keeps a save made in between", async () => {
    h.db.tables.learn_progress.push({ user_id: "student-1", state: { xp: 40 }, updated_at: "2026-12-15T05:00:00.000Z" });
    const r = await submitModuleTest(mod.id, allRight);
    expect(r.ok).toBe(true);
    const row = h.db.tables.learn_progress[0] as { state: { xp: number; study: { tests: Record<string, { best: number }> } } };
    expect(row.state.xp).toBe(40);
    expect(row.state.study.tests[mod.id].best).toBe(mcq.length);
    expect(h.db.tables.learn_events).toEqual([
      expect.objectContaining({ user_id: "student-1", type: "module_test", kind: "passed", item: mod.id, ok: null, prompt: `${mcq.length}/${mcq.length}` }),
    ]);
  });

  it("refuses odd input before counting a sitting", async () => {
    expect((await submitModuleTest("nope", allRight)).ok).toBe(false);
    expect((await submitModuleTest(mod.id, [] as unknown as Record<string, number>)).ok).toBe(false);
    expect(h.limits).toEqual([]);
  });
});

describe("submitCheckpoint", () => {
  it("keeps the option picked with the server's own mark", async () => {
    const m = MODULES.find((x) => checkpoints(x).some((c) => checkpointQuestions(x, c).mcq.length > 1))!;
    const cp = checkpoints(m).find((c) => checkpointQuestions(m, c).mcq.length > 1)!;
    const [a, b] = checkpointQuestions(m, cp).mcq;
    const wrong = b.answer === 0 ? 1 : 0;
    const r = await submitCheckpoint(m.id, cp.n, { [mcqKey(cp.key, a)]: a.answer, [mcqKey(cp.key, b)]: wrong });
    expect(r).toMatchObject({ ok: true, right: 1, total: 2 });
    expect(h.recorded).toEqual([{ tool: "study-check", answers: [
      { item: mcqKey(cp.key, a), correct: true, pick: a.answer },
      { item: mcqKey(cp.key, b), correct: false, pick: wrong },
    ] }]);
  });
});
