import { beforeEach, describe, expect, it, vi } from "vitest";

/* The writers applySaves calls: only the history writer and practice answer matter here. */
const h = vi.hoisted(() => ({
  recorded: [] as { tool: string; answers: unknown[] }[],
  practice: null as null | { saved: boolean; retry?: boolean },
  bank: true,
  practiceCalls: [] as { item: string; clientId?: string | null }[],
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/learn/events-store", async () => {
  const { z } = await import("zod");
  return { learnEventsSchema: z.object({}).passthrough(), storeLearnEvents: async () => "ok" };
});
vi.mock("@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions", () => ({ markLessonComplete: async () => ({ ok: true }), pingProgress: async () => ({ ok: true }) }));
vi.mock("@/app/(dashboard)/study/actions", () => ({ saveLearnState: async () => ({ ok: true }) }));
vi.mock("@/app/(dashboard)/study/map/actions", () => ({
  answerPractice: async (p: { item: string }, clientId?: string | null) => {
    h.practiceCalls.push({ item: p.item, clientId });
    return h.practice ?? { saved: false };
  },
}));
vi.mock("@/lib/learn/model/topics", () => ({ bankItem: (id: string) => (h.bank ? { item: { id, kind: "tf" }, skill: "s" } : null) }));
vi.mock("@/lib/history/actions", () => ({
  recordMyAnswers: async (tool: string, answers: unknown[]) => {
    h.recorded.push({ tool, answers });
    return { ok: true };
  },
}));

import { applySaves } from "./apply";

const me = { id: "u1", role: "student" };
const history = (id: string, tool: string) => ({ id, kind: "history" as const, payload: { tool, answers: [{ item: "phq9-neha:score", correct: true }] } });
const practice = (id: string) => ({ id, kind: "practice" as const, payload: { item: "q1", choice: true } });

beforeEach(() => {
  h.recorded.length = 0;
  h.practice = null;
  h.bank = true;
  h.practiceCalls.length = 0;
});

describe("save queue: answer history", () => {
  it("drops Testing Lab items: only the server's own marking writes them, and they are never retried", async () => {
    const r = await applySaves(me, [history("a", "testing")]);
    expect(r).toEqual([{ id: "a", status: "drop" }]);
    expect(h.recorded).toEqual([]);
  });

  it("still stores other tools' answers in the same batch", async () => {
    const r = await applySaves(me, [history("a", "testing"), history("b", "detective")]);
    expect(r).toEqual([
      { id: "a", status: "drop" },
      { id: "b", status: "ok" },
    ]);
    expect(h.recorded.map((x) => x.tool)).toEqual(["detective"]);
  });
});

describe("save queue: practice answers", () => {
  it("drops a question that is not in the bank", async () => {
    h.bank = false;
    expect(await applySaves(me, [practice("a")])).toEqual([{ id: "a", status: "drop" }]);
    expect(h.practiceCalls).toEqual([]);
  });

  it("stores a saved answer and passes its save id as the idempotency key", async () => {
    h.practice = { saved: true };
    expect(await applySaves(me, [practice("a")])).toEqual([{ id: "a", status: "ok" }]);
    expect(h.practiceCalls).toEqual([{ item: "q1", clientId: "a" }]);
  });

  it("retries an answer whose required write failed for a passing reason", async () => {
    h.practice = { saved: false, retry: true };
    expect(await applySaves(me, [practice("a")])).toEqual([{ id: "a", status: "retry" }]);
  });

  it("drops an answer that can never be stored (not a learner, or tables missing)", async () => {
    h.practice = { saved: false };
    expect(await applySaves(me, [practice("a")])).toEqual([{ id: "a", status: "drop" }]);
  });
});
