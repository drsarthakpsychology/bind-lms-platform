import { afterEach, describe, expect, it, vi } from "vitest";

/** A failed read of the cohort members must not read as "nobody is in a cohort". */
const h = vi.hoisted(() => ({ result: { data: [] as unknown[] | null, error: null as { code?: string; message: string } | null } }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => {
      const q = { select: () => q, order: () => q, range: async () => h.result };
      return q;
    },
  }),
}));

import { loadCohortMap, loadCohortMapSafe, loadCohortMapStrict, resetCohortLastGood } from "./cohort-map";

afterEach(() => {
  vi.restoreAllMocks();
  resetCohortLastGood();
});

describe("cohort map", () => {
  it("lists each student's cohorts", async () => {
    h.result = { data: [{ cohort_id: "c1", user_id: "a" }, { cohort_id: "c2", user_id: "a" }, { cohort_id: "c1", user_id: "b" }], error: null };
    expect(await loadCohortMapStrict()).toEqual(new Map([["a", ["c1", "c2"]], ["b", ["c1"]]]));
  });

  it("throws when the read fails, marked as a database that could not be reached", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    h.result = { data: null, error: { code: "08006", message: "connection failure" } };
    await expect(loadCohortMapStrict()).rejects.toMatchObject({ dbUnreachable: true });
    h.result = { data: null, error: { code: "42501", message: "permission denied" } };
    await expect(loadCohortMapStrict()).rejects.toThrow(/cohort members read failed/);
  });

  it("is empty when the cohort tables were never created", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    h.result = { data: null, error: { code: "PGRST205", message: "Could not find the table 'public.cohort_members' in the schema cache" } };
    expect((await loadCohortMapStrict()).size).toBe(0);
  });

  it("the soft read (other callers) still answers an empty map on a failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    h.result = { data: null, error: { code: "42501", message: "permission denied" } };
    expect((await loadCohortMap()).size).toBe(0);
  });

  it("the safe read (who sees whom) uses the last good map on a failure, and throws when there is none", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    h.result = { data: null, error: { message: "TypeError: fetch failed" } };
    // Never "nobody is in a cohort": that would put every student on one board.
    await expect(loadCohortMapSafe()).rejects.toMatchObject({ dbUnreachable: true });
    h.result = { data: [{ cohort_id: "c1", user_id: "a" }], error: null };
    const good = await loadCohortMapSafe();
    expect(good).toEqual(new Map([["a", ["c1"]]]));
    h.result = { data: null, error: { message: "TypeError: fetch failed" } };
    expect(await loadCohortMapSafe()).toEqual(good);
  });
});
