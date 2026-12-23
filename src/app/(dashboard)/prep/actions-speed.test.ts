import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Exam Prep "Check": the section check, the rate limit and the live mock check
 * run at the same time. The answer record is saved before the reply (a quick
 * bookmark must not land between its read and write); the model update after.
 */
const STEP = 25;
const h = vi.hoisted(() => ({
  after: [] as (() => unknown)[],
  saved: [] as unknown[][],
  recorded: [] as unknown[][],
  allowed: true,
  live: [] as string[],
  blocked: false,
}));
const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), STEP));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/server", () => ({ after: (f: () => unknown) => void h.after.push(f) }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => wait({ status: "ok", profile: { id: "stu", role: "student", scope: "full" } }) }));
vi.mock("@/lib/auth/api-guard", () => ({ denyUnlessGate: async () => wait(h.blocked ? { status: 403 } : null) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => true, rateLimitWrite: async () => wait(h.allowed) }));
vi.mock("@/lib/ai/client", () => ({ aiChat: vi.fn() }));
vi.mock("@/lib/prep/server", () => ({
  liveMockHolds: async (_u: string, q: string) => wait(h.live.includes(q)),
  recordPrep: async (...a: unknown[]) => void h.recorded.push(a),
  finishAttempt: vi.fn(),
  loadAttempt: vi.fn(),
  loadProfile: vi.fn(),
  loadSeenRows: vi.fn(),
  saveInterview: vi.fn(),
  standingFor: vi.fn(),
  startAttempt: vi.fn(),
}));
vi.mock("@/lib/prep/answers", () => ({ loadAnswers: vi.fn(), saveAnswer: async (...a: unknown[]) => (h.saved.push(a), true), saveAnswers: vi.fn(), setSaved: vi.fn() }));

import { BANK, learnHrefForQuestion } from "@/lib/prep/bank";
import { checkAnswer } from "./actions";

const q = BANK.find((x) => !x.visual) ?? BANK[0];

beforeEach(() => {
  h.after = [];
  h.saved = [];
  h.recorded = [];
  h.allowed = true;
  h.live = [];
  h.blocked = false;
});

describe("prep check speed", () => {
  it("answers after two waits (sign-in, then every check together), not four", async () => {
    const t = performance.now();
    const r = await checkAnswer({ id: q.id, choice: q.answer, ms: 1200 });
    const took = performance.now() - t;
    expect(took).toBeLessThan(STEP * 3);
    expect(r).toMatchObject({ id: q.id, answer: q.answer, explanation: q.explanation, learnHref: learnHrefForQuestion(q), ...(q.visual ? { visual: q.visual } : {}), correct: true });
  });

  it("saves the answer record before the reply and the model update after it", async () => {
    const wrong = (q.answer + 1) % 4;
    const r = await checkAnswer({ id: q.id, choice: wrong, ms: 900 });
    expect(r).toMatchObject({ correct: false });
    expect(h.saved).toEqual([["stu", q.id, wrong, false]]);
    expect(h.recorded).toEqual([]);
    for (const task of h.after) await task();
    expect(h.saved).toEqual([["stu", q.id, wrong, false]]);
    expect(h.recorded).toEqual([["stu", [{ q, outcome: 0, ms: 900 }]]]);
  });

  it("keeps the refusal order: section switched off, then limited, then in a mock; nothing saved", async () => {
    h.blocked = true;
    h.allowed = false;
    h.live = [q.id];
    expect(await checkAnswer({ id: q.id, choice: 0 })).toMatchObject({ error: "signin" });
    h.blocked = false;
    expect(await checkAnswer({ id: q.id, choice: 0 })).toMatchObject({ error: "limited" });
    h.allowed = true;
    expect(await checkAnswer({ id: q.id, choice: 0 })).toMatchObject({ error: "in_mock" });
    expect(h.after).toEqual([]);
  });
});
