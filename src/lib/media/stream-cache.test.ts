import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { forgetStreamVerdicts, getStreamVerdict, setStreamVerdict, VERDICT_TTL_MS } from "./stream-cache";

const yes = { ok: true, authorized: true, resolved: null };

afterEach(() => vi.useRealTimers());

describe("cached video verdicts after a lecture is taken away", () => {
  it("forgetting a lecture for one person drops their website and app entries only", () => {
    setStreamVerdict("u1", "L1", yes);
    setStreamVerdict("app:u1", "L1", yes);
    setStreamVerdict("u2", "L1", yes);
    setStreamVerdict("u1", "L2", yes);
    forgetStreamVerdicts(["L1"], "u1");
    expect(getStreamVerdict("u1", "L1")).toBeNull();
    expect(getStreamVerdict("app:u1", "L1")).toBeNull();
    expect(getStreamVerdict("u2", "L1")).not.toBeNull();
    expect(getStreamVerdict("u1", "L2")).not.toBeNull();
  });

  it("forgetting a lecture for a whole cohort drops it for everyone", () => {
    setStreamVerdict("u3", "L3", yes);
    setStreamVerdict("app:u4", "L3", yes);
    forgetStreamVerdicts(["L3"]);
    expect(getStreamVerdict("u3", "L3")).toBeNull();
    expect(getStreamVerdict("app:u4", "L3")).toBeNull();
  });

  it("a cached yes lasts at most a minute on any server", () => {
    vi.useFakeTimers();
    setStreamVerdict("u5", "L5", yes);
    vi.advanceTimersByTime(VERDICT_TTL_MS - 1);
    expect(getStreamVerdict("u5", "L5")).not.toBeNull();
    vi.advanceTimersByTime(2);
    expect(getStreamVerdict("u5", "L5")).toBeNull();
    expect(VERDICT_TTL_MS).toBeLessThanOrEqual(60_000);
  });
});
