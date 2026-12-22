import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 0 }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));
vi.mock("@/lib/notify/send", () => ({ batchIdFor: (k: string) => `batch:${k}`, sendNotifications: async () => ({ error: null, created: 0 }) }));

import { COHORT, seedOpd, sid } from "./server-testkit";
import { loadCohort } from "./load";
import { instant } from "../time";

/** Monday 14 Dec 2026, 09:00 India time. */
const NOW = instant("2026-12-14", "09:00");

const EXTRA = "e0e0e0e0-0000-4000-8000-000000000001";
const REG = "a5a5a5a5-0000-4000-8000-000000000001";

function withExtra(rows: Record<string, unknown>[]) {
  return seedOpd({ students: 2, quota: 4, extra: { clinic_opd_assignments: rows, clinic_opd_pairs: [], clinic_opd_away_ranges: [] } });
}

describe("loadCohort: extra days are additional exposure", () => {
  const assignments = [
    { id: REG, cohort_id: COHORT, user_id: sid(0), date: "2026-12-16", batch: "morning", state: "published", source: "new", origin: "engine", pinned: false },
    { id: EXTRA, cohort_id: COHORT, user_id: sid(0), date: "2026-12-17", batch: "morning", state: "published", source: "new", origin: "admin", pinned: true, kind: "extra", extra_id: "e1" },
  ];

  it("filters the extra out of the planner's current days, subtracts its seat, and still returns every published row", async () => {
    const loaded = (await loadCohort(withExtra(assignments), COHORT, NOW))!;
    // loadCohort.assignments keeps every published row, the extra included.
    expect(loaded.assignments.map((a) => a.id).sort()).toEqual([EXTRA, REG].sort());
    // The planner's current days leave the extra out.
    expect(loaded.input.current.map((d) => d.id)).toEqual([REG]);
    // Its seat is held: the extra day's session has one fewer seat than configured (2 - 1).
    const session = loaded.input.sessions.find((s) => s.date === "2026-12-17" && s.batch === "morning");
    expect(session).toBeTruthy();
    expect(session!.seats).toBe(1);
  });

  it("the planner sees the same mandatory days with and without an extra day", async () => {
    const withDay = (await loadCohort(withExtra(assignments), COHORT, NOW))!;
    const without = (await loadCohort(withExtra([assignments[0]!]), COHORT, NOW))!;
    // Same mandatory current days: the extra never becomes a need or a surplus.
    expect(withDay.input.current.map((d) => d.id)).toEqual(without.input.current.map((d) => d.id));
    // The extra student's requirement and done count are unchanged by the day itself.
    const s = (x: typeof withDay.input) => x.students.find((st) => st.userId === sid(0))!;
    expect(s(withDay.input).required).toBe(s(without.input).required);
    // The only difference is the held seat on the extra's own date.
    const withSession = withDay.input.sessions.find((x) => x.date === "2026-12-17" && x.batch === "morning")!;
    const withoutSession = without.input.sessions.find((x) => x.date === "2026-12-17" && x.batch === "morning")!;
    expect(withSession.seats).toBe(withoutSession.seats - 1);
  });
});
