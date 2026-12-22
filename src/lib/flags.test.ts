import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const h = vi.hoisted(() => ({ error: null as null | { code?: string; message?: string }, rows: [] as { key: string; status: string }[] }));

vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({
        then: (ok: (v: unknown) => unknown) => Promise.resolve(h.error ? { data: null, error: h.error } : { data: h.rows, error: null }).then(ok),
      }),
    }),
  }),
}));

/** A fresh copy of the module, so its cache and in-flight read start empty. */
async function fresh() {
  vi.resetModules();
  return await import("./flags");
}

beforeEach(() => {
  h.error = null;
  h.rows = [];
});

afterEach(() => {
  vi.useRealTimers();
});

describe("readFlags / readFlagsResult", () => {
  it("reads the rows and fills in the defaults", async () => {
    h.rows = [{ key: "learn", status: "unlocked" }, { key: "osce", status: "off" }];
    const { readFlags, readFlagsResult } = await fresh();
    expect(await readFlags()).toEqual({ learn: "unlocked", osce: "off", testing_lab: "off" });
    expect(await readFlagsResult()).toEqual({ ready: true, flags: { learn: "unlocked", osce: "off", testing_lab: "off" } });
  });

  it("reports a failed read instead of caching an empty set", async () => {
    h.error = { message: "fetch failed" };
    const { readFlagsResult } = await fresh();
    expect(await readFlagsResult()).toEqual({ ready: false, flags: null });
  });

  it("keeps last-known-good within the staleness bound on a transient failure", async () => {
    vi.useFakeTimers();
    const { readFlagsResult } = await fresh();
    h.rows = [{ key: "learn", status: "unlocked" }];
    expect(await readFlagsResult()).toEqual({ ready: true, flags: { learn: "unlocked" } });
    h.error = { message: "fetch failed" };
    vi.advanceTimersByTime(31_000); // past the 30s freshness TTL, inside the 5min stale bound
    expect(await readFlagsResult()).toEqual({ ready: false, flags: { learn: "unlocked" } });
  });

  it("readFlags() answers the last-known-good map on failure, or empty only when nothing is known", async () => {
    const { readFlags } = await fresh();
    h.error = { message: "fetch failed" };
    expect(await readFlags()).toEqual({});
  });
});
