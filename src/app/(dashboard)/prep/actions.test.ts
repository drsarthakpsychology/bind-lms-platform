import { beforeEach, describe, expect, it, vi } from "vitest";

/** Prep answers stay hidden during a live timed mock, are rate limited, and respect lectures-only / Access switches. */
const h = vi.hoisted(() => ({
  session: { status: "ok", profile: { id: "stu", role: "student", scope: "full" } } as { status: string; profile: { id: string; role: string; scope: string } },
  blocked: false,
  allowed: true,
  live: [] as string[],
  gates: [] as string[],
  recorded: 0,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/server", () => ({ after: (f: () => unknown) => void f() }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => h.session }));
vi.mock("@/lib/auth/api-guard", () => ({ denyUnlessGate: async (_p: unknown, g: { path: string }) => (h.gates.push(g.path), h.blocked ? { status: 403 } : null) }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: async () => true, rateLimitWrite: async () => h.allowed }));
vi.mock("@/lib/ai/client", () => ({ aiChat: vi.fn() }));
vi.mock("@/lib/prep/server", () => ({
  liveMockHolds: async (_u: string, q: string) => h.live.includes(q),
  recordPrep: async () => void h.recorded++,
  finishAttempt: vi.fn(),
  loadAttempt: vi.fn(),
  loadProfile: vi.fn(),
  loadSeenRows: vi.fn(),
  saveInterview: vi.fn(),
  standingFor: vi.fn(),
  startAttempt: vi.fn(),
}));
vi.mock("@/lib/prep/answers", () => ({ loadAnswers: vi.fn(), saveAnswer: async () => true, saveAnswers: vi.fn(), setSaved: vi.fn() }));

import { BANK } from "@/lib/prep/bank";
import { checkAnswer, revealAnswer } from "./actions";

const q = BANK[0];

beforeEach(() => {
  h.session = { status: "ok", profile: { id: "stu", role: "student", scope: "full" } };
  h.blocked = false;
  h.allowed = true;
  h.live = [];
  h.gates = [];
  h.recorded = 0;
});

describe("prep answers during a timed mock", () => {
  it("refuses reveal and check while the question is in the student's live mock", async () => {
    h.live = [q.id];
    const msg = "This question is in your mock. Submit the mock to see the answers.";
    expect(await revealAnswer(q.id)).toEqual({ error: "in_mock", message: msg });
    expect(await checkAnswer({ id: q.id, choice: 0 })).toEqual({ error: "in_mock", message: msg });
    expect(h.recorded).toBe(0);
  });

  it("allows both once the mock is submitted (no live mock holds it)", async () => {
    h.live = ["some-other-question"];
    expect(await revealAnswer(q.id)).toMatchObject({ answer: q.answer });
    expect(await checkAnswer({ id: q.id, choice: q.answer })).toMatchObject({ correct: true });
  });

  it("is rate limited per student", async () => {
    h.allowed = false;
    const no = { error: "limited", message: "Too many tries just now. Wait a minute." };
    expect(await revealAnswer(q.id)).toEqual(no);
    expect(await checkAnswer({ id: q.id, choice: 0 })).toEqual(no);
  });

  it("refuses a student whose Prep access is switched off or lectures-only, and checks the /prep gate", async () => {
    h.blocked = true;
    await expect(revealAnswer(q.id)).rejects.toThrow();
    expect(await checkAnswer({ id: q.id, choice: 0 })).toMatchObject({ error: "signin" });
    expect(new Set(h.gates)).toEqual(new Set(["/prep"]));
  });
});
