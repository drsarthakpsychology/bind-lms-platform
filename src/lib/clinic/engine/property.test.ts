import { describe, expect, it, vi } from "vitest";
import { addDays, mondayOf, weekday } from "../time";
import { checkPlan } from "./check";
import { hasDash } from "./explain";
import { nextInput, planOpd } from "./plan";
import { pileUpCohort, randomCohort, shuffled, withPairs } from "./testkit";
import type { EngineInput, EngineOutput, Shift } from "./types";

// Many seeds: slower than 20 seconds when the machine is busy.
vi.setConfig({ testTimeout: 120_000 });

const SEEDS = 400;

function strip(out: EngineOutput) {
  // Everything except the hash (the hash is checked on its own).
  return JSON.stringify({ ...out, inputHash: "" });
}

/**
 * Could this student come to this session, from the input and the final plan
 * alone? (Open, their dates, time of day, not away, notice, not freed lately,
 * no other day that date, room in the week.)
 */
function couldCome(input: EngineInput, out: EngineOutput, userId: string, date: string, batch: Shift): boolean {
  const s = input.students.find((x) => x.userId === userId)!;
  const r = input.rules;
  const sess = input.sessions.find((x) => x.date === date && x.batch === batch);
  if (!sess || !sess.open || weekday(date) === 0 || (input.holidays ?? []).includes(date) || (input.cancelled ?? []).some((c) => c.date === date && c.batch === batch)) return false;
  if (date < s.startDate || date < addDays(input.today, r.noticeDays)) return false;
  const last = [s.endDate, r.cohortEnd].filter((x): x is string => !!x).sort()[0];
  if (last && date > last) return false;
  if (s.shift !== "both" && s.shift !== batch) return false;
  if (s.away.includes(date) || (s.leave ?? []).includes(date) || s.recentlyFreed.includes(date)) return false;
  if (out.schedule.some((d) => d.userId === userId && d.date === date)) return false;
  const inWeek = [...input.current.filter((d) => d.date < input.today), ...out.schedule].filter((d) => d.userId === userId && mondayOf(d.date) === mondayOf(date)).length;
  return inWeek < r.maxPerWeek;
}

for (const tight of [false, true]) {
  const gen = (seed: number) => randomCohort(seed, { tight });
  const label = tight ? "crowded cohorts (0 to 2 seats, up to 120 students)" : "random cohorts";

  describe(`OPD engine on ${label}`, () => {
    it("never breaks a hard rule, checked by the independent checker", () => {
      const failures: string[] = [];
      for (let seed = 1; seed <= SEEDS; seed++) {
        const input = gen(seed);
        const out = planOpd(input);
        const v = checkPlan(input, out);
        if (v.length) failures.push(`seed ${seed}: ${v.slice(0, 3).map((x) => `${x.rule} ${x.userId ?? ""} ${x.date ?? ""} ${x.text}`).join("; ")}`);
        expect(out.stats.settled, `seed ${seed} did not settle`).toBe(true);
      }
      expect(failures).toEqual([]);
    });

    it("never deletes a day and inserts the same student, date and time again", () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const input = gen(seed);
        const out = planOpd(input);
        const byId = new Map(input.current.map((d) => [d.id, d]));
        const deleted = new Set(out.apply.deleteIds.map((id) => `${byId.get(id)!.userId}|${byId.get(id)!.date}|${byId.get(id)!.batch}`));
        for (const ins of out.apply.inserts) expect(deleted.has(`${ins.userId}|${ins.date}|${ins.batch}`), `seed ${seed}`).toBe(false);
      }
    });

    it("gives the same plan for the same input, in any order", () => {
      for (let seed = 1; seed <= 150; seed++) {
        const input = gen(seed);
        const a = planOpd(input);
        const b = planOpd(input);
        const c = planOpd(shuffled(input, seed * 7));
        expect(strip(b)).toBe(strip(a));
        expect(strip(c)).toBe(strip(a));
        expect(c.inputHash).toBe(a.inputHash);
      }
    });

    it("changes nothing when run again on its own result", () => {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const input = gen(seed);
        const out = planOpd(input);
        const next = nextInput(input, out);
        const again = planOpd(next);
        expect(again.changes, `seed ${seed}`).toEqual([]);
        expect(checkPlan(next, again)).toEqual([]);
      }
    });

    it("never gives a new day to a lower priority student when a waiting High student could have come, unless the lower one was at risk", () => {
      for (let seed = 1; seed <= 250; seed++) {
        const input = gen(seed);
        const out = planOpd(input);
        const highs = out.waiting
          .map((w) => input.students.find((s) => s.userId === w.userId)!)
          .filter((s) => s.priority === "high" && s.status === "active");
        if (!highs.length) continue;
        for (const d of out.schedule) {
          if (d.state === "kept") continue;
          const other = input.students.find((s) => s.userId === d.userId)!;
          if (other.priority === "high") continue;
          for (const h of highs) {
            if (!couldCome(input, out, h.userId, d.date, d.batch)) continue;
            expect(out.ranks[d.userId]?.atRisk && !out.ranks[h.userId]?.atRisk, `seed ${seed}: ${d.userId} got ${d.date} ${d.batch} while ${h.userId} waits`).toBe(true);
          }
        }
      }
    });

    it("writes plain words with no dashes", () => {
      for (let seed = 1; seed <= 100; seed++) {
        const out = planOpd(gen(seed));
        const texts = [
          ...out.changes.map((c) => c.reason),
          ...out.waiting.map((w) => w.text),
          ...out.cannotFinish.map((c) => c.reason),
          ...out.cannotPlan.map((c) => c.reason),
          ...out.free.map((f) => f.text),
          ...out.problems.map((p) => p.text),
        ];
        for (const t of texts) {
          expect(hasDash(t), t).toBe(false);
          expect(t).not.toMatch(/undefined|NaN|null/);
        }
      }
    });
  });
}

describe("OPD engine on overbooked pile-ups (0 to 2 seats, up to 5 days each, same-date pairs, pins)", () => {
  it("passes the independent checker on 1500 seeds, also when run again on its own result", () => {
    const failures: string[] = [];
    for (let seed = 1; seed <= 1500; seed++) {
      const input = pileUpCohort(seed);
      const out = planOpd(input);
      const v = checkPlan(input, out);
      if (v.length) failures.push(`seed ${seed}: ${v.slice(0, 3).map((x) => `${x.rule} ${x.userId ?? ""} ${x.date ?? ""} ${x.batch ?? ""} ${x.text}`).join("; ")}`);
      const next = nextInput(input, out);
      const again = planOpd(next);
      if (again.changes.length) failures.push(`seed ${seed}: second run changed ${again.changes.length} days`);
      const v2 = checkPlan(next, again);
      if (v2.length) failures.push(`seed ${seed} second run: ${v2[0]!.rule} ${v2[0]!.text}`);
    }
    expect(failures).toEqual([]);
  });

  it("gives the same plan in any order", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const input = pileUpCohort(seed);
      expect(strip(planOpd(shuffled(input, seed * 13))), `seed ${seed}`).toBe(strip(planOpd(input)));
    }
  });
});

describe("OPD engine with students linked as travelling together (pairs and groups of three)", () => {
  const gens: [string, (seed: number) => EngineInput, number][] = [
    ["random cohorts", (seed) => withPairs(randomCohort(seed), seed), 400],
    ["crowded cohorts", (seed) => withPairs(randomCohort(seed, { tight: true }), seed), 400],
    ["overbooked pile-ups", (seed) => withPairs(pileUpCohort(seed), seed), 800],
  ];
  for (const [label, gen, seeds] of gens) {
    it(`breaks no rule on ${label}: the independent checker passes, it settles, and a second run changes nothing`, () => {
      const failures: string[] = [];
      let splits = 0;
      for (let seed = 1; seed <= seeds; seed++) {
        const input = gen(seed);
        const out = planOpd(input);
        splits += out.pairSplits.length;
        const v = checkPlan(input, out);
        if (v.length) failures.push(`seed ${seed}: ${v.slice(0, 3).map((x) => `${x.rule} ${x.userId ?? ""} ${x.date ?? ""} ${x.text}`).join("; ")}`);
        if (!out.stats.settled) failures.push(`seed ${seed} did not settle`);
        const next = nextInput(input, out);
        const again = planOpd(next);
        if (again.changes.length) failures.push(`seed ${seed}: second run changed ${again.changes.length} days`);
        const v2 = checkPlan(next, again);
        if (v2.length) failures.push(`seed ${seed} second run: ${v2[0]!.rule} ${v2[0]!.text}`);
        for (const sp of out.pairSplits) for (const a of sp.apart) if (hasDash(a.text) || !a.text) failures.push(`seed ${seed}: bad split text`);
      }
      expect(failures).toEqual([]);
      // The pair report is exercised.
      expect(splits).toBeGreaterThan(0);
    });

    it(`gives the same plan in any order on ${label}`, () => {
      for (let seed = 1; seed <= 150; seed++) {
        const input = gen(seed);
        expect(strip(planOpd(shuffled(input, seed * 11))), `seed ${seed}`).toBe(strip(planOpd(input)));
      }
    });
  }

  it("never gives a new day to a lower priority student over a waiting High student because of a travel partner", () => {
    for (let seed = 1; seed <= 250; seed++) {
      const input = withPairs(randomCohort(seed), seed);
      const out = planOpd(input);
      const highs = out.waiting.map((w) => input.students.find((s) => s.userId === w.userId)!).filter((s) => s.priority === "high" && s.status === "active");
      for (const d of out.schedule) {
        if (d.state === "kept") continue;
        const other = input.students.find((s) => s.userId === d.userId)!;
        if (other.priority === "high") continue;
        for (const h of highs) {
          if (!couldCome(input, out, h.userId, d.date, d.batch)) continue;
          expect(out.ranks[d.userId]?.atRisk && !out.ranks[h.userId]?.atRisk, `seed ${seed}`).toBe(true);
        }
      }
    }
  });
});

describe("input hash", () => {
  it("changes when an input changes", () => {
    const input = randomCohort(3);
    const h = planOpd(input).inputHash;
    expect(planOpd({ ...input, today: "2030-01-01" }).inputHash).not.toBe(h);
    expect(planOpd({ ...input, students: input.students.map((s, i) => (i === 0 ? { ...s, done: s.done + 1 } : s)) }).inputHash).not.toBe(h);
    expect(planOpd({ ...input, holidays: ["2027-02-01"] }).inputHash).not.toBe(h);
    expect(planOpd({ ...input, students: input.students.map((s, i) => (i === 0 ? { ...s, pairId: "g1" } : s)) }).inputHash).not.toBe(h);
    // No pair set: the hash is the one from before pairs existed (no re-plan just because of the update).
    expect(planOpd({ ...input, students: input.students.map((s) => ({ ...s, pairId: null })) }).inputHash).toBe(h);
  });
});
