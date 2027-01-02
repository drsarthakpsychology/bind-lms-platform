import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
const sight = vi.hoisted(() => ({ hidden: new Set<string>() }));
vi.mock("@/lib/people/sight", async (real) => ({ ...(await real<object>()), adminSight: async () => ({ hiddenCohorts: sight.hidden, hiddenStudents: new Set() }) }));

import { olderCohorts, type Db } from "./data";
import { COHORT, seedOpd, sid } from "./engine/server-testkit";
import { homeWeek } from "./home-week";
import { instant } from "./time";

const NOW = instant("2026-12-16", "12:00");
const ses = (id: string, date: string, cohort: string, kind = "opd_morning") => ({ id, title: "Mood", kind, date, start_time: "09:00:00", end_time: "13:00:00", cohort_ids: [cohort], status: "scheduled", compulsory: false });
const world = () => {
  const db = seedOpd({ extra: { clinic_sessions: [ses("a", "2026-12-15", COHORT), ses("b", "2026-12-16", COHORT, "class"), ses("c", "2026-12-17", "gone"), ses("old", "2026-08-04", COHORT)], clinic_opd_assignments: [{ id: "x", cohort_id: COHORT, user_id: sid(0), date: "2026-12-15", batch: "morning", state: "published" }] } });
  db.tables.cohorts!.push({ id: "gone", name: "Cohort 1", status: "ended", created_at: "2026-01-01T00:00:00Z", completed_at: null });
  return db as unknown as Db;
};

it("one week of the running batches he sees, any week", async () => {
  sight.hidden = new Set();
  const r = await homeWeek(world(), null, NOW);
  expect(r.monday).toBe("2026-12-14");
  expect(r.items.map((x) => [x.id, x.opd, x.come])).toEqual([["a", "morning", 1], ["b", null, null]]);
  expect((await homeWeek(world(), "2026-08-05", NOW)).items.map((x) => x.id)).toEqual(["old"]);
});

it("ended and hidden batches are the older ones", async () => {
  sight.hidden = new Set();
  expect((await olderCohorts(world())).map((c) => c.id)).toEqual(["gone"]);
  sight.hidden = new Set([COHORT]);
  expect((await olderCohorts(world())).map((c) => c.id).sort()).toEqual([COHORT, "gone"].sort());
  expect((await homeWeek(world(), null, NOW)).items).toEqual([]);
});
