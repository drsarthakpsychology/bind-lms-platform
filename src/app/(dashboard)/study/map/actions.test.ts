import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  role: "student" as string,
  attempt: "saved" as "saved" | "retry" | "unavailable",
  recorded: "saved" as "saved" | "retry" | "unavailable",
  logThrows: false,
  calls: [] as { fn: string; clientId?: string | null }[],
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => ({ status: "ok", profile: { id: "u1", role: h.role } }),
}));
vi.mock("@/lib/auth/scope", () => ({ isLecturesOnly: () => false }));
vi.mock("@/lib/learn/model/topics", () => ({
  bankItem: () => ({ item: { id: "q1", kind: "tf" as const, answer: true }, skill: "depression:criteria", topic: "depression", family: "mood" }),
  gradeChoice: () => ({ ok: true, chosen: "True", correct: "True" }),
}));
vi.mock("@/lib/learn/model/server", () => ({
  recordAttempt: async (_u: string, _a: unknown, _now: Date, clientId?: string | null) => (h.calls.push({ fn: "recordAttempt", clientId }), h.attempt),
  logEvents: async () => {
    h.calls.push({ fn: "logEvents" });
    if (h.logThrows) throw new Error("log failed");
  },
}));
vi.mock("@/lib/history/server", () => ({
  recordStatus: async (_u: string, _t: string, _i: string, _c: unknown, _now: Date, clientId?: string | null) => (h.calls.push({ fn: "recordStatus", clientId }), h.recorded),
}));

import { answerPractice } from "./actions";

const input = { item: "q1", choice: true as const };

beforeEach(() => {
  h.role = "student";
  h.attempt = "saved";
  h.recorded = "saved";
  h.logThrows = false;
  h.calls = [];
});

describe("answerPractice", () => {
  it("is saved when both required writes land", async () => {
    expect(await answerPractice(input)).toEqual({ ok: true, saved: true, retry: false });
  });

  it("is retry when the model write failed for a passing reason", async () => {
    h.attempt = "retry";
    expect(await answerPractice(input)).toEqual({ ok: true, saved: false, retry: true });
  });

  it("is retry when the history write failed for a passing reason", async () => {
    h.recorded = "retry";
    expect(await answerPractice(input)).toEqual({ ok: true, saved: false, retry: true });
  });

  it("is saved when the model is unavailable but history stored", async () => {
    h.attempt = "unavailable";
    expect(await answerPractice(input)).toEqual({ ok: true, saved: true, retry: false });
  });

  it("is saved when history is unavailable but the model stored", async () => {
    h.recorded = "unavailable";
    expect(await answerPractice(input)).toEqual({ ok: true, saved: true, retry: false });
  });

  it("is not saved and not retried when neither table exists", async () => {
    h.attempt = "unavailable";
    h.recorded = "unavailable";
    expect(await answerPractice(input)).toEqual({ ok: true, saved: false, retry: false });
  });

  it("a failed analytics log never loses the answer", async () => {
    h.logThrows = true;
    expect(await answerPractice(input)).toEqual({ ok: true, saved: true, retry: false });
  });

  it("grades but does not save for staff accounts", async () => {
    h.role = "admin";
    const r = await answerPractice(input);
    expect(r).toEqual({ ok: true, saved: false });
    expect(h.calls).toEqual([]);
  });

  it("passes the stable save id through to both writes (idempotency)", async () => {
    await answerPractice(input, "save-123");
    expect(h.calls).toEqual(
      expect.arrayContaining([
        { fn: "recordAttempt", clientId: "save-123" },
        { fn: "recordStatus", clientId: "save-123" },
      ]),
    );
  });
});
