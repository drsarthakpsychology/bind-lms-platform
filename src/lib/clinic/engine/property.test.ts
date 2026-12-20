import { describe, expect, it } from "vitest";
import { checkPlan } from "./check";
import { hasDash } from "./explain";
import { nextInput, planOpd } from "./plan";
import { randomCohort, shuffled } from "./testkit";

const SEEDS = 400;

function strip(out: ReturnType<typeof planOpd>) {
  // Everything except the hash (the hash is checked on its own).
  return JSON.stringify({ ...out, inputHash: "" });
}

describe("OPD engine on random cohorts", () => {
  it("never breaks a hard rule", () => {
    const failures: string[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const input = randomCohort(seed);
      const out = planOpd(input);
      const v = checkPlan(input, out);
      if (v.length) failures.push(`seed ${seed}: ${v.slice(0, 3).map((x) => `${x.rule} ${x.userId ?? ""} ${x.date ?? ""} ${x.text}`).join("; ")}`);
      expect(out.stats.settled, `seed ${seed} did not settle`).toBe(true);
    }
    expect(failures).toEqual([]);
  });

  it("never deletes a day and inserts the same student, date and time again", () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const input = randomCohort(seed);
      const out = planOpd(input);
      const byId = new Map(input.current.map((d) => [d.id, d]));
      const deleted = new Set(out.apply.deleteIds.map((id) => `${byId.get(id)!.userId}|${byId.get(id)!.date}|${byId.get(id)!.batch}`));
      for (const ins of out.apply.inserts) expect(deleted.has(`${ins.userId}|${ins.date}|${ins.batch}`), `seed ${seed}`).toBe(false);
    }
  });

  it("gives the same plan for the same input, in any order", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const input = randomCohort(seed);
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
      const input = randomCohort(seed);
      const out = planOpd(input);
      const again = planOpd(nextInput(input, out));
      expect(again.changes, `seed ${seed}`).toEqual([]);
    }
  });

  it("changes the input hash when an input changes", () => {
    const input = randomCohort(3);
    const h = planOpd(input).inputHash;
    expect(planOpd({ ...input, today: "2030-01-01" }).inputHash).not.toBe(h);
    expect(planOpd({ ...input, students: input.students.map((s, i) => (i === 0 ? { ...s, done: s.done + 1 } : s)) }).inputHash).not.toBe(h);
    expect(planOpd({ ...input, holidays: ["2027-02-01"] }).inputHash).not.toBe(h);
  });

  it("never leaves a High priority student waiting while a lower one gets a new day on a session both can use", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const input = randomCohort(seed);
      const out = planOpd(input);
      const waitingHigh = new Set(out.waiting.filter((w) => input.students.find((s) => s.userId === w.userId)?.priority === "high" && input.students.find((s) => s.userId === w.userId)?.status === "active").map((w) => w.userId));
      if (!waitingHigh.size) continue;
      for (const d of out.schedule) {
        if (d.state !== "added") continue;
        const lower = input.students.find((s) => s.userId === d.userId)!;
        if (lower.priority === "high") continue;
        const why = out.why[`${d.userId}|${d.date}|${d.batch}`];
        // A lower student only beats a High one when they were at risk of not finishing.
        for (const r of why?.facts.runnersUp ?? []) {
          if (waitingHigh.has(r.userId)) expect(r.decidedBy, `seed ${seed}`).toBe("at_risk");
        }
      }
    }
  });

  it("writes plain words with no dashes", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const out = planOpd(randomCohort(seed));
      const texts = [...out.changes.map((c) => c.reason), ...out.waiting.map((w) => w.text), ...out.cannotFinish.map((c) => c.reason), ...out.free.map((f) => f.text), ...out.problems.map((p) => p.text)];
      for (const t of texts) {
        expect(hasDash(t), t).toBe(false);
        expect(t).not.toMatch(/undefined|NaN|null/);
      }
    }
  });
});
