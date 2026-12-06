import { beforeEach, describe, expect, it, vi } from "vitest";

const writes: { tool: string; answers: unknown[] }[] = [];
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "ok", profile: { id: "u1" } }) }));
vi.mock("./server", () => ({
  loadHistory: async () => ({ ready: true, map: new Map() }),
  recordHistory: async (_u: string, tool: string, answers: unknown[]) => {
    writes.push({ tool, answers });
    return true;
  },
}));

import { recordMyAnswers } from "./actions";
import { SERVER_MARKED } from "./order";

beforeEach(() => {
  writes.length = 0;
});

describe("recordMyAnswers", () => {
  it("refuses server-marked tools and writes nothing", async () => {
    expect(SERVER_MARKED.has("testing")).toBe(true);
    expect(await recordMyAnswers("testing", [{ item: "phq9-neha:score", correct: true }])).toEqual({ ok: false });
    expect(writes).toEqual([]);
  });

  it("still records other tools", async () => {
    expect(await recordMyAnswers("osce", [{ item: "s1", correct: true }])).toEqual({ ok: true });
    expect(writes).toHaveLength(1);
    expect(writes[0].tool).toBe("osce");
  });
});
