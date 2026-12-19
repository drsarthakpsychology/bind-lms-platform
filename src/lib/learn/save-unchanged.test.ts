import { describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { normalise, type LearnState } from "./engine";

const h = vi.hoisted(() => ({ db: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: async () => undefined }));
vi.mock("@/lib/auth/active", () => ({ activeUserId: async () => "u1" }));

import { sameJson, writeLearnState } from "./save-state";

const T0 = "2026-12-15T01:00:00.000Z";
const writes = (db: TestDb) => db.log.filter((l) => l.table === "learn_progress");
type StoredRow = { state: LearnState; xp: number; updated_at: string };

describe("writeLearnState", () => {
  it("does not write when the stored row already holds exactly this state", async () => {
    const first = makeTestDb({});
    h.db = first;
    const saved = await writeLearnState(normalise({ xp: 0, dailyGoal: 30 }));
    expect(saved.ok).toBe(true);
    expect(writes(first)).toHaveLength(1);
    const row = first.tables.learn_progress[0] as StoredRow;
    const stamp = row.updated_at;

    // The same copy again (a second tab, the app asking again after a lost answer).
    const again = await writeLearnState(saved.state!);
    expect(again).toMatchObject({ ok: true, clamped: false });
    expect(again.state).toEqual(saved.state);
    expect(writes(first)).toHaveLength(1);
    expect(row.updated_at).toBe(stamp);
  });

  it("still writes when anything changed, or when the points column is behind the state", async () => {
    const stored = normalise({ xp: 0, dailyGoal: 30 });
    const db = makeTestDb({ learn_progress: [{ user_id: "u1", state: stored, xp: 0, updated_at: T0 }] });
    h.db = db;
    const r = await writeLearnState({ ...stored, dailyGoal: 50 });
    expect(r.ok).toBe(true);
    expect(writes(db)).toHaveLength(1);
    expect((db.tables.learn_progress[0] as StoredRow).state.dailyGoal).toBe(50);

    const behind = makeTestDb({ learn_progress: [{ user_id: "u1", state: stored, xp: 7, updated_at: T0 }] });
    h.db = behind;
    expect((await writeLearnState(stored)).ok).toBe(true);
    expect(writes(behind)).toHaveLength(1);
    expect((behind.tables.learn_progress[0] as StoredRow).xp).toBe(0);
  });

  it("does not write over a server save that landed between its read and its write", async () => {
    const stored = normalise({ xp: 0, dailyGoal: 30 });
    const db = makeTestDb({ learn_progress: [{ user_id: "u1", state: stored, xp: 0, updated_at: T0 }] });
    const until = Date.now() + 3600_000;
    let raced = false;
    // Another writer (a paid run, stored by the server) saves just before our first write.
    h.db = {
      from(table: string) {
        const q = db.from(table) as unknown as Record<string, (...a: unknown[]) => unknown>;
        const update = q.update.bind(q);
        q.update = (p: unknown) => {
          if (table === "learn_progress" && !raced) {
            raced = true;
            db.tables.learn_progress[0] = { user_id: "u1", state: { ...stored, usedRuns: { run1: until } }, xp: 0, updated_at: "2026-12-15T01:00:05.000Z" };
          }
          return update(p);
        };
        return q;
      },
    };
    const r = await writeLearnState({ ...stored, dailyGoal: 50 });
    expect(r.ok).toBe(true);
    const row = db.tables.learn_progress[0] as StoredRow;
    // Both saves are there: the run the server stored and the student's change.
    expect(row.state.usedRuns).toEqual({ run1: until });
    expect(row.state.dailyGoal).toBe(50);
    expect(r.state?.usedRuns).toEqual({ run1: until });
  });
});

describe("sameJson", () => {
  it("ignores key order and undefined fields, nothing else", () => {
    expect(sameJson({ a: 1, b: { c: [1, 2], d: undefined } }, { b: { c: [1, 2] }, a: 1 })).toBe(true);
    expect(sameJson({ a: 1, b: { c: [1, 2] } }, { a: 1, b: { c: [2, 1] } })).toBe(false);
    expect(sameJson({ a: 1 }, { a: 1, b: null })).toBe(false);
  });
});
