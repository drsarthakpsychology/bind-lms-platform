import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

vi.mock("server-only", () => ({}));

import { countSubmissions } from "./load";

const db = (res: { count: number | null; error: unknown }) =>
  ({ from: () => ({ select: () => ({ eq: async () => res }) }) }) as unknown as SupabaseClient;

describe("countSubmissions", () => {
  it("gives the count", async () => {
    expect(await countSubmissions(db({ count: 3, error: null }), "f1")).toBe(3);
    expect(await countSubmissions(db({ count: 0, error: null }), "f1")).toBe(0);
  });
  it("a failed count reads as has answers, never as none", async () => {
    expect(await countSubmissions(db({ count: null, error: { message: "timeout" } }), "f1")).toBeGreaterThan(0);
    expect(await countSubmissions(db({ count: null, error: null }), "f1")).toBeGreaterThan(0);
  });
});
