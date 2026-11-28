import { describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ gt: "" as string, data: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => {
  const chain: Record<string, unknown> = {};
  Object.assign(chain, {
    select: () => chain,
    eq: () => chain,
    is: () => chain,
    gt: (_c: string, v: string) => ((h.gt = v), chain),
    limit: () => chain,
    then: (r: (v: unknown) => unknown) => r({ data: h.data, error: null }),
  });
  return { createAdminClient: () => ({ from: () => chain }) };
});

import { liveMockHolds } from "./server";
import { MOCK_GRACE_MS } from "./grace";
import { playFailure } from "@/lib/app-api/play";

describe("liveMockHolds", () => {
  it("holds a question that is in an open mock, and keeps hiding it through the 90 second grace", async () => {
    h.data = [{ paper: { specId: "s", sections: [{ title: "A", ids: ["q1", "q2"], wanted: 2 }] } }];
    const now = new Date("2026-11-28T10:00:00Z");
    expect(await liveMockHolds("u", "q2", now)).toBe(true);
    expect(await liveMockHolds("u", "other", now)).toBe(false);
    expect(Date.parse(h.gt)).toBe(now.getTime() - MOCK_GRACE_MS);
  });
});

describe("playFailure with a typed refusal", () => {
  it("uses the plain message", () => {
    expect(playFailure({ error: "in_mock", message: "Submit the mock first." })).toBe("Submit the mock first.");
    expect(playFailure({ error: "Plain words" })).toBe("Plain words");
  });
});
