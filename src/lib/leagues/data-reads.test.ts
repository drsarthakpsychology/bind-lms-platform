import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeDb, type FakeDb } from "@/lib/test-mode/fake-db";

/**
 * Student and leaderboard reads against a fake database that, like the real
 * API, returns at most 1000 rows per read. Before the fix every read past
 * 1000 rows was silently cut off.
 */

vi.mock("server-only", () => ({}));
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db, createClient: async () => db }));
vi.mock("@/lib/standing/cohort-map", () => ({ loadCohortMap: async () => new Map<string, string[]>(), loadCohortMapSafe: async () => new Map<string, string[]>() }));

const uid = (i: number) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
const N = 1500;

function seed(): FakeDb {
  const profiles = Array.from({ length: N }, (_, i) => ({ id: uid(i), name: `Student ${i}`, email: `s${i}@gmail.com`, role: "student", is_test: false, status: "active", block_reason: null }));
  const learn_progress = profiles.map((p, i) => ({ user_id: p.id, xp: i, state: { xp: i, history: i < 5 ? { "2026-11-24": 100000 } : {}, lessons: { big: { stars: 3, best: 1, plays: 1 } } } }));
  return fakeDb({ profiles, learn_progress }, { cap: 1000 });
}

beforeEach(async () => {
  db = seed();
  (await import("@/lib/learn/leaderboard")).resetBoardCache();
});

describe("leaderboard", () => {
  it("ranks every student, past 1000", async () => {
    const { loadBoard } = await import("@/lib/learn/leaderboard");
    const board = await loadBoard();
    expect(board.length).toBe(N);
    // XP comes through the slim state read.
    expect(Math.max(...board.map((r) => r.xp))).toBe(N - 1);
  });
  it("is read once a minute, not on every view", async () => {
    const { loadBoard } = await import("@/lib/learn/leaderboard");
    await Promise.all([loadBoard(), loadBoard()]);
    const after = { ...db.reads };
    await loadBoard();
    expect(db.reads).toEqual(after);
    // Two pages of each table (1500 rows), one shared read for both callers.
    expect(after.learn_progress).toBe(2);
    expect(after.profiles).toBe(2);
  });
});

describe("students", () => {
  it("loadStudents sees every student", async () => {
    const { loadStudents } = await import("./data");
    expect((await loadStudents(db as never)).length).toBe(N);
  });
});
