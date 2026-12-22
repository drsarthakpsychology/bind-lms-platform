import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({ ...(await orig<typeof import("react")>()), cache: <T,>(fn: T) => fn }));

const state = vi.hoisted(() => ({ error: null as null | { code?: string; message?: string }, rows: [] as { feature: string }[] }));

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => {
      const q: Record<string, (...a: unknown[]) => unknown> = {
        select: () => q,
        eq: () => q,
        limit: () => ({
          then: (ok: (v: unknown) => unknown) => Promise.resolve(state.error ? { data: null, error: state.error } : { data: state.rows, error: null }).then(ok),
        }),
      };
      return q;
    },
  }),
}));

import { blockedList, blocksTableMissing, blocksUnavailable, loadMyBlocks } from "./blocks";

beforeEach(() => {
  state.error = null;
  state.rows = [];
});

describe("loadMyBlocks", () => {
  it("is ready with the blocked features when the student has some", async () => {
    state.rows = [{ feature: "/games" }, { feature: "/practice" }];
    expect(await loadMyBlocks("u1")).toEqual({ ready: true, blocked: ["/games", "/practice"] });
  });

  it("is ready with zero blocks when the student has none", async () => {
    state.rows = [];
    expect(await loadMyBlocks("u1")).toEqual({ ready: true, blocked: [] });
  });

  it("treats only a positively-identified missing table as ready with nothing off", async () => {
    state.error = { code: "PGRST205", message: "Could not find the table 'public.access_blocks' in the schema cache" };
    expect(await loadMyBlocks("u1")).toEqual({ ready: true, blocked: [] });
    state.error = { code: "42P01", message: 'relation "public.access_blocks" does not exist' };
    expect(await loadMyBlocks("u1")).toEqual({ ready: true, blocked: [] });
  });

  it("reports unavailable (never an empty list) on a timeout or permission error", async () => {
    state.error = { message: "fetch failed" };
    expect(await loadMyBlocks("u1")).toEqual({ ready: false, reason: "unavailable" });
  });
});

describe("blockedList / blocksUnavailable / blocksTableMissing", () => {
  it("maps the read to a display list and flags unavailability for gates", () => {
    expect(blockedList({ ready: true, blocked: ["/games"] })).toEqual(["/games"]);
    expect(blockedList({ ready: false, reason: "unavailable" })).toEqual([]);
    expect(blockedList(["/games"])).toEqual(["/games"]);
    expect(blocksUnavailable({ ready: false, reason: "unavailable" })).toBe(true);
    expect(blocksUnavailable({ ready: true, blocked: [] })).toBe(false);
    expect(blocksUnavailable(["/games"])).toBe(false);
    expect(blocksTableMissing({ code: "PGRST205", message: "x" })).toBe(true);
    expect(blocksTableMissing({ code: "42P01" })).toBe(true);
    expect(blocksTableMissing({ message: "fetch failed" })).toBe(false);
    expect(blocksTableMissing(null)).toBe(false);
  });
});
