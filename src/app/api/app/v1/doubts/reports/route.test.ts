import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ result: { error: null } as { error: string | null }, calls: [] as unknown[] }));
vi.mock("@/app/(dashboard)/doubts/actions", () => ({ reportDoubt: async (i: unknown) => (h.calls.push(i), h.result) }));
vi.mock("@/lib/app-api/route", () => ({
  GATES: { doubts: { path: "/doubts" } },
  appRoute: (_o: unknown, fn: (c: { body: (s: { parse: (x: unknown) => unknown }) => Promise<unknown> }) => Promise<unknown>) => async (input: unknown) => fn({ body: async (s) => s.parse(input) }),
}));

import { POST } from "./route";

const D = "11111111-1111-4111-8111-111111111111";
const call = POST as unknown as (b: unknown) => Promise<unknown>;

beforeEach(() => {
  h.result = { error: null };
  h.calls = [];
});

describe("POST /doubts/reports", () => {
  it("passes a doubt, an answer or a person report on and answers reported", async () => {
    expect(await call({ doubtId: D })).toEqual({ reported: true });
    expect(await call({ doubtId: D, replyId: D, about: "person" })).toEqual({ reported: true });
    expect(h.calls).toHaveLength(2);
  });

  it("turns the plain-words errors into answer codes", async () => {
    h.result = { error: "Reporting isn't set up yet. Ask your admin to run the new database step." };
    await expect(call({ doubtId: D })).rejects.toMatchObject({ code: "unavailable" });
    h.result = { error: "Slow down a moment and try again." };
    await expect(call({ doubtId: D })).rejects.toMatchObject({ code: "rate_limited" });
    h.result = { error: "That one isn't open to you." };
    await expect(call({ doubtId: D })).rejects.toMatchObject({ code: "not_found" });
  });

  it("refuses a body without a doubt, or with a bad kind", async () => {
    await expect(call({})).rejects.toBeTruthy();
    await expect(call({ doubtId: D, about: "everyone" })).rejects.toBeTruthy();
  });
});
