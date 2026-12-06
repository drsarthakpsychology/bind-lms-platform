import { beforeEach, describe, expect, it, vi } from "vitest";

/* The writers applySaves calls: only the history writer matters here. */
const h = vi.hoisted(() => ({ recorded: [] as { tool: string; answers: unknown[] }[] }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/learn/events-store", async () => {
  const { z } = await import("zod");
  return { learnEventsSchema: z.object({}).passthrough(), storeLearnEvents: async () => "ok" };
});
vi.mock("@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions", () => ({ markLessonComplete: async () => ({ ok: true }), pingProgress: async () => ({ ok: true }) }));
vi.mock("@/app/(dashboard)/study/actions", () => ({ saveLearnState: async () => ({ ok: true }) }));
vi.mock("@/app/(dashboard)/study/map/actions", () => ({ answerPractice: async () => undefined }));
vi.mock("@/lib/learn/model/topics", () => ({ bankItem: () => null }));
vi.mock("@/lib/history/actions", () => ({
  recordMyAnswers: async (tool: string, answers: unknown[]) => {
    h.recorded.push({ tool, answers });
    return { ok: true };
  },
}));

import { applySaves } from "./apply";

const me = { id: "u1", role: "student" };
const history = (id: string, tool: string) => ({ id, kind: "history" as const, payload: { tool, answers: [{ item: "phq9-neha:score", correct: true }] } });

beforeEach(() => {
  h.recorded.length = 0;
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
