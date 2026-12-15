import { describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import { normalise, type LearnState } from "./engine";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => undefined }));
vi.mock("@/lib/auth/active", () => ({ activeUserId: async () => "u1" }));

import { writeLearnState } from "./save-state";

/** The app's used runs and checks belong to the server: a website save can neither add nor drop one. */
describe("writeLearnState and the used lists", () => {
  it("keeps the stored lists and ignores what the browser sends", async () => {
    const until = Date.now() + 3600_000;
    const stored = normalise({ xp: 10, usedRuns: { run1: until }, usedTickets: { "C:t1": until } });
    const db = makeTestDb({ learn_progress: [{ user_id: "u1", state: stored, updated_at: new Date().toISOString() }] });
    h.db = db;
    // An older copy (no lists) with an injected run that was never paid.
    const sent = normalise({ xp: 10, usedRuns: { injected: until + 9 } });
    const r = await writeLearnState(sent);
    expect(r.ok).toBe(true);
    const row = db.tables.learn_progress[0] as { state: LearnState };
    expect(row.state.usedRuns).toEqual({ run1: until });
    expect(row.state.usedTickets).toEqual({ "C:t1": until });
  });
});
