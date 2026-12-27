import { expect, it, vi } from "vitest";

/** Home's "sessions to review" with more practice sessions than one read returns. */
const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ hiddenPeople: new Set(), startsOn: new Map() }) }));
vi.mock("@/lib/people/roster-data", () => ({ loadRoster: async () => ({ rows: [], everyone: [], cohorts: [] }) }));
vi.mock("@/lib/analytics/activity", () => ({ loadActivity: async () => ({ rows: [] }) }));
vi.mock("@/lib/email/failed", () => ({ loadOpenFailures: async () => [] }));
vi.mock("@/lib/doubts/data", () => ({ openComplaintCount: async () => 0 }));
vi.mock("@/lib/crm/due", () => ({ followUpsDueNow: async () => ({ count: 0 }) }));
vi.mock("./clinic-todo-load", () => ({ loadClinicTodo: async () => ({ first: [], rest: [] }) }));

import { fakeDb } from "@/lib/test-mode/fake-db";
import { loadAdminOverview } from "./overview";

it("a second session past row 1000 still counts, so it is not taken for a first one", async () => {
  h.db = fakeDb(
    {
      sim_sessions: [{ user_id: "a" }, ...Array.from({ length: 1200 }, (_, i) => ({ user_id: `x${i}` })), { user_id: "a" }],
      sim_scores: [{ session_id: "s", user_id: "a", rubric: {} }, { session_id: "t", user_id: "x1", rubric: {} }],
    },
    { cap: 1000 },
  );
  const o = await loadAdminOverview();
  expect(o.actions.find((a) => a.href === "/admin/sim-review")!.count).toBe(1);
});
