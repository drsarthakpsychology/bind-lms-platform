import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (f: unknown) => f }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { createAdminClient } from "@/lib/supabase/server";
import { withNewPoints, type PointsNow } from "./data";
import { WEEK_MAX, weekPoints } from "./rules";
import { factsOf, readFacts2 } from "./v2";
import { PART2, tally2, type Fact2 } from "./v2-rules";

const MON = "2026-12-21";
const right = (item: string, level: 1 | 2 | 3 = 1, day = MON): Fact2 => ({ kind: "right", user: "a", day, item, level });

describe("the new points rule", () => {
  it("is 50, 25 and 25; a question counts once a week and again the next week; hard ones give more", () => {
    expect(PART2.right.max + PART2.fixed.max + PART2.helping.max).toBe(WEEK_MAX);
    const w = tally2([right("q1"), right("q1", 1, "2026-12-23"), right("q2", 3), right("q1", 1, "2026-12-14")], "2026-12-26");
    expect(w.get(MON)!.get("a")).toEqual({ right: 5, fixed: 0, helping: 0, total: 5 });
    expect(w.get("2026-12-14")!.get("a")!.total).toBe(1);
    const lots = tally2([...Array(40)].flatMap((_, i): Fact2[] => [right(`q${i}`, 3), { ...right(`q${i}`, 3), kind: "fixed" } as Fact2, { kind: "help", user: "a", day: MON, item: `d${i}`, helped: true }]), "2026-12-26");
    expect(lots.get(MON)!.get("a")).toEqual({ right: 50, fixed: 25, helping: 25, total: 100 });
  });

  it("old weeks: from the first and the last answer; a fix needs a wrong first answer", () => {
    const q = { user: "a", item: "q", level: 1 as const, times: 3, firstAt: "2026-12-08T06:00:00Z", firstOk: false, lastAt: "2026-12-22T06:00:00Z", lastOk: true };
    expect(factsOf(q, "2025-01-06", null).map((f) => [f.kind, f.day])).toEqual([["right", "2026-12-22"], ["fixed", "2026-12-22"]]);
    // From the first exact week on only the database says what was fixed.
    expect(factsOf(q, "2025-01-06", "2026-12-14").map((f) => f.kind)).toEqual(["right"]);
    expect(factsOf({ ...q, firstOk: true, lastOk: false }, "2025-01-06", null).map((f) => [f.kind, f.day])).toEqual([["right", "2026-12-08"]]);
  });

  it("a mistake is fixed only by a right answer on a later day in India", async () => {
    const q = { user: "a", item: "q", level: 1 as const, times: 2, firstOk: false, lastOk: true };
    // 11:50 pm and 00:10 am in India are two days, 6 am and 11 pm are one.
    expect(factsOf({ ...q, firstAt: "2026-12-21T18:20:00Z", lastAt: "2026-12-21T18:40:00Z" }, MON, null).map((f) => f.kind)).toEqual(["right", "fixed"]);
    expect(factsOf({ ...q, firstAt: "2026-12-22T00:30:00Z", lastAt: "2026-12-22T17:30:00Z" }, MON, null).map((f) => f.kind)).toEqual(["right"]);
    // What the database noted before its new step: the same day is taken out again.
    const row = (item: string, first: string, last: string) => ({ user_id: "a", tool: "mse", item, seen_count: 2, first_at: first, first_ok: false, last_seen_at: last, last_correct: true });
    const db = makeTestDb({
      item_stats: [], prep_answers: [], daily_case_results: [], doubt_replies: [],
      answer_history: [row("q1", "2026-12-22T05:00:00Z", "2026-12-22T05:01:00Z"), row("q2", "2026-12-21T05:00:00Z", "2026-12-22T05:01:00Z")],
      answer_weeks: [{ user_id: "a", week: MON, item: "mse:q1", fixed: true }, { user_id: "a", week: MON, item: "mse:q2", fixed: true }],
    }) as unknown as ReturnType<typeof createAdminClient>;
    expect((await readFacts2(db, MON)).filter((f) => f.kind === "fixed").every((f) => f.item === "mse:q2")).toBe(true);
  });

  it("helping counts a classmate's doubt once; own doubts, hidden answers and one's own mark give nothing extra", async () => {
    const at = "2026-12-22T06:00:00Z";
    const reply = (id: string, doubt: string, user: string, over = {}) => ({ id, doubt_id: doubt, user_id: user, hidden: false, created_at: at, ...over });
    const db = makeTestDb({
      item_stats: [], answer_history: [], prep_answers: [], daily_case_results: [],
      answer_weeks: [{ user_id: "a", week: MON, item: "mse:q1", fixed: true }],
      doubts: [{ id: "d1", user_id: "b", kind: "doubt", status: "open", solved_reply_id: null }, { id: "d2", user_id: "a", kind: "doubt", status: "open", solved_reply_id: null }, { id: "d3", user_id: "b", kind: "doubt", status: "solved", solved_reply_id: "r4" }],
      doubt_replies: [reply("r1", "d1", "a"), reply("r2", "d1", "a"), reply("r3", "d2", "a"), reply("r4", "d3", "a"), reply("r5", "d3", "c", { hidden: true })],
      doubt_votes: [{ reply_id: "r1", user_id: "a" }],
    }) as unknown as ReturnType<typeof createAdminClient>;
    const w = tally2(await readFacts2(db, MON), "2026-12-26").get(MON)!;
    expect(w.get("a")).toEqual({ right: 1, fixed: 2, helping: 15, total: 18 });
    expect(w.has("c")).toBe(false);
  });

  it("switched on: the new numbers stand in, attendance and cases give nothing, and the days in a row stay", () => {
    const old: PointsNow = { today: "2026-12-26", week: MON, from: MON, ready: true, weeks: new Map([[MON, new Map([["a", weekPoints({ hard: 0, medium: 0, easy: 3, days: 0b11, cases: 2, attended: 2 })]])]]) };
    const now = withNewPoints(old, tally2([right("q1", 3)], "2026-12-26")).weeks.get(MON)!.get("a")!;
    expect(now).toMatchObject({ total: 4, right: 4, cases: 0, attendance: 0, mask: 0b11 });
    expect(withNewPoints(old, new Map()).weeks.get(MON)!.get("a")!.total).toBe(0);
  });
});
