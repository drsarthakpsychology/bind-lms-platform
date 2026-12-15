import { describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null, createClient: async () => null }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => undefined }));

import { recordModuleTest, updateLearnStateChecked } from "./save-state";
import { normalise, type LearnState } from "./engine";

/** The test database, where another save lands just before our first write (once). */
function racing(db: TestDb, otherSave: () => void) {
  let raced = false;
  return {
    from(table: string) {
      const q = db.from(table) as unknown as Record<string, (...a: unknown[]) => unknown>;
      const update = q.update.bind(q);
      q.update = (p: unknown) => {
        if (table === "learn_progress" && !raced) {
          raced = true;
          otherSave();
        }
        return update(p);
      };
      return q;
    },
  };
}

const bump = (s: LearnState): LearnState => ({ ...s, streak: { ...s.streak, lastDay: "2026-12-15" } });

describe("updateLearnStateChecked", () => {
  it("does not write over a save that landed in between: it re-reads and applies the change to the newer copy", async () => {
    const db = makeTestDb({ learn_progress: [{ user_id: "u1", state: normalise({ xp: 10 }), updated_at: "2026-12-15T01:00:00.000Z" }] });
    const r = await updateLearnStateChecked(
      // A new row object: the test database hands back its own rows, so changing one in place would change our read too.
      racing(db, () => (db.tables.learn_progress[0] = { user_id: "u1", state: normalise({ xp: 99 }), updated_at: "2026-12-15T01:00:05.000Z" })),
      "u1",
      bump,
    );
    expect(r.ok).toBe(true);
    const row = db.tables.learn_progress[0] as { state: LearnState };
    expect(row.state.xp).toBe(99);
    expect(row.state.streak.lastDay).toBe("2026-12-15");
  });

  it("writes a first row when the student has none", async () => {
    const db = makeTestDb({ learn_progress: [] });
    const r = await updateLearnStateChecked(db, "u2", bump);
    expect(r.ok).toBe(true);
    expect(db.tables.learn_progress).toHaveLength(1);
  });

  it("gives up after two changed reads instead of writing blind", async () => {
    const db = makeTestDb({ learn_progress: [{ user_id: "u1", state: normalise({ xp: 10 }), updated_at: "t0" }] });
    let n = 0;
    const always = {
      from(table: string) {
        const q = db.from(table) as unknown as Record<string, (...a: unknown[]) => unknown>;
        const update = q.update.bind(q);
        q.update = (p: unknown) => {
          db.tables.learn_progress[0] = { ...db.tables.learn_progress[0], updated_at: `t${++n}` };
          return update(p);
        };
        return q;
      },
    };
    expect(await updateLearnStateChecked(always, "u1", bump)).toEqual({ ok: false, reason: "busy" });
    expect((db.tables.learn_progress[0] as { state: LearnState }).state.xp).toBe(10);
  });

  it("says read when the row cannot be read", async () => {
    const db = makeTestDb({}, ["learn_progress"]);
    expect(await updateLearnStateChecked(db, "u1", bump)).toEqual({ ok: false, reason: "read" });
  });
});

describe("recordModuleTest", () => {
  it("writes one row with pass or not, the score, and no ok (kept out of league answers)", async () => {
    const db = makeTestDb({ learn_events: [] });
    expect(await recordModuleTest(db, "u1", "mod-3", 8, 10, 80)).toBe(true);
    expect(await recordModuleTest(db, "u1", "mod-3", 7, 10, 80)).toBe(true);
    expect(db.tables.learn_events.map((e) => [e.type, e.kind, e.item, e.ok, e.score, e.prompt])).toEqual([
      ["module_test", "passed", "mod-3", null, 0.8, "8/10"],
      ["module_test", "not_passed", "mod-3", null, 0.7, "7/10"],
    ]);
  });

  it("never throws when the table is missing", async () => {
    expect(await recordModuleTest(makeTestDb({}, ["learn_events"]), "u1", "m", 1, 2, 80)).toBe(false);
  });
});
