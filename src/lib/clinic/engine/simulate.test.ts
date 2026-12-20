import { describe, expect, it } from "vitest";
import { mulberry32 } from "../round-plan";
import { addDays, daysBetween, weekday } from "../time";
import { checkPlan } from "./check";
import { planOpd } from "./plan";
import { RULES, sessionsFor, student } from "./testkit";
import type { EngineDay, EngineInput, EngineStudent, Violation } from "./types";

/**
 * Many weeks of a cohort: the planner runs (every day, or once a week as the
 * owner's timer does), the plan is applied, students come to their days and log
 * a different number of cases each visit (1 to 3), some miss a day. The next
 * run plans from the real counts.
 */
function simulate(seed: number, opts: { students: number; weeks: number; runEvery: "day" | "week" }) {
  const rng = mulberry32(seed);
  const int = (lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
  const start = "2027-01-04";
  const days = opts.weeks * 7;
  const sessions = sessionsFor(start, days + 14, { morning: 5, evening: 5 });
  const studs: EngineStudent[] = Array.from({ length: opts.students }, (_, i) => {
    const dur = [30, 60, 90][i % 3]!;
    const s0 = addDays(start, [0, 7, 14][i % 3]!);
    return student(`s${String(i).padStart(3, "0")}`, {
      priority: (["high", "normal", "low"] as const)[i % 3],
      shift: (["morning", "evening", "both"] as const)[int(0, 2)],
      startDate: s0,
      endDate: addDays(s0, dur),
      away: Array.from({ length: int(0, 4) }, () => addDays(start, int(0, days))),
      required: 7,
      teamId: `t${i % 10}`,
    });
  });
  const done = new Map(studs.map((s) => [s.userId, 0]));
  const finishedOn = new Map<string, string>();
  const visits = new Map<string, number>();
  const missed = new Set<string>();
  let rows: EngineDay[] = [];
  let nextId = 0;
  const autoMoves: { userId: string; on: string }[] = [];
  const freed: { userId: string; date: string; on: string }[] = [];
  const violations: Violation[] = [];
  const codes = new Map<string, number>();
  /** Students the planner said could not finish in time, and when it first said so. */
  const flagged = new Map<string, string>();
  let runs = 0;
  let maxMs = 0;

  for (let t = 0; t < days; t++) {
    const today = addDays(start, t);
    const runToday = opts.runEvery === "day" || weekday(today) === 1;
    if (runToday) {
      const input: EngineInput = {
        today,
        seed: 42,
        rules: { ...RULES, expectedCasesPerVisit: 2 },
        sessions,
        students: studs.map((s) => ({
          ...s,
          done: done.get(s.userId)!,
          // The caller passes each student's own average once they have logged a visit.
          expectedCasesPerVisit: visits.get(s.userId) ? done.get(s.userId)! / visits.get(s.userId)! : null,
          recentAutoMoves: autoMoves.filter((m) => m.userId === s.userId && daysBetween(m.on, today) < 7).length,
          recentlyFreed: freed.filter((f) => f.userId === s.userId && daysBetween(f.on, today) < 2).map((f) => f.date),
        })),
        current: rows,
      };
      const t0 = performance.now();
      const out = planOpd(input);
      maxMs = Math.max(maxMs, performance.now() - t0);
      runs++;
      violations.push(...checkPlan(input, out).map((v) => ({ ...v, text: `${today}: ${v.text}` })));
      for (const c of out.cannotFinish) if (!flagged.has(c.userId)) flagged.set(c.userId, today);
      for (const c of out.changes) {
        codes.set(c.code, (codes.get(c.code) ?? 0) + 1);
        if (c.countsToBudget) autoMoves.push({ userId: c.userId, on: today });
        if (c.from) freed.push({ userId: c.userId, date: c.from.date, on: today });
      }
      const del = new Set(out.apply.deleteIds);
      rows = rows.filter((r) => !del.has(r.id));
      for (const ins of out.apply.inserts) rows.push({ id: `n${nextId++}`, ...ins, pinned: false, logged: false, origin: "engine" });
    }
    // The day happens.
    rows = rows.map((r) => {
      if (r.date !== today || r.logged) return r;
      if (rng() < 0.1) {
        missed.add(r.userId);
        return r;
      }
      const cases = int(1, 3);
      done.set(r.userId, done.get(r.userId)! + cases);
      visits.set(r.userId, (visits.get(r.userId) ?? 0) + 1);
      if (done.get(r.userId)! >= 7 && !finishedOn.has(r.userId)) finishedOn.set(r.userId, today);
      return { ...r, logged: true };
    });
  }
  return { studs, done, finishedOn, flagged, missed, violations, codes, autoMoves, runs, maxMs, rows };
}

describe("multi week simulation with real case counts", () => {
  for (const runEvery of ["day", "week"] as const) {
    it(`keeps every rule and finishes students in time (planner runs every ${runEvery})`, () => {
      for (const seed of [1, 2, 3]) {
        const r = simulate(seed, { students: 60, weeks: 14, runEvery });
        expect(r.violations, `seed ${seed}`).toEqual([]);
        // Change limit: never more than 2 automatic moves for one student in any 7 days.
        for (const m of r.autoMoves) {
          const inWeek = r.autoMoves.filter((x) => x.userId === m.userId && daysBetween(x.on, m.on) >= 0 && daysBetween(x.on, m.on) < 7).length;
          expect(inWeek).toBeLessThanOrEqual(2);
        }
        // Everyone finishes before their internship ends, or the planner said in time that they would not.
        let finished = 0;
        for (const s of r.studs) {
          const on = r.finishedOn.get(s.userId);
          if (on && on <= s.endDate!) {
            finished++;
            continue;
          }
          // Not finishing is only allowed when the planner said so before the end, or the student missed a day.
          const told = r.flagged.get(s.userId);
          const toldInTime = !!told && told <= s.endDate!;
          expect(toldInTime || r.missed.has(s.userId), `${s.userId} seed ${seed} done ${r.done.get(s.userId)}, told ${told}`).toBe(true);
        }
        expect(finished / r.studs.length).toBeGreaterThanOrEqual(runEvery === "day" ? 0.97 : 0.9);
        // Re-planning from real counts actually happened both ways.
        expect(r.codes.get("released_done") ?? 0).toBeGreaterThan(0);
        expect(r.codes.get("added_need") ?? 0).toBeGreaterThan(0);
        // Finished students have no day left after they finished.
        for (const s of r.studs) {
          const on = r.finishedOn.get(s.userId);
          if (!on) continue;
          // Freed at the first run after they finished (the next day, or the next Monday).
          let firstRun = addDays(on, 1);
          while (runEvery === "week" && weekday(firstRun) !== 1) firstRun = addDays(firstRun, 1);
          const later = r.rows.filter((x) => x.userId === s.userId && x.date >= firstRun && !x.logged);
          expect(later, s.userId).toEqual([]);
        }
        expect(r.maxMs).toBeLessThan(500);
      }
    });
  }
});
