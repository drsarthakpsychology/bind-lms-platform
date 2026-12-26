import { describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null }));

import { CLOCK_JOB, clockLine, loadClock } from "./clock";

const NOW = Date.parse("2026-12-28T06:00:00Z");
const ago = (min: number) => new Date(NOW - min * 60_000).toISOString();
const load = (rows: Record<string, unknown>[], missing: string[] = []) => loadClock(makeTestDb({ job_runs: rows }, missing) as never, NOW);

describe("the clock line", () => {
  it("works while it called in the last 30 minutes, and says stopped after that", async () => {
    expect((await load([{ job: CLOCK_JOB, started_at: ago(200) }, { job: CLOCK_JOB, started_at: ago(29) }])).state).toBe("ok");
    const late = await load([{ job: CLOCK_JOB, started_at: ago(31) }]);
    expect(late.state).toBe("late");
    expect(clockLine(late)).toMatch(/stopped\. Last check 28 Dec/);
  });
  it("a call from GitHub does not hide a clock that stopped", async () => {
    expect((await load([{ job: CLOCK_JOB, started_at: ago(90) }, { job: "internal:clinic-reminders", started_at: ago(1) }])).state).toBe("late");
  });
  it("off before the first call, and unknown when it cannot be read", async () => {
    expect((await load([])).state).toBe("off");
    expect((await load([], ["job_runs"])).state).toBe("unknown");
  });
  it("no long dashes", () => {
    for (const state of ["ok", "late", "off", "unknown"] as const) expect(clockLine({ state, lastAt: ago(5) })).not.toMatch(/[\u2013\u2014]/);
  });
});
