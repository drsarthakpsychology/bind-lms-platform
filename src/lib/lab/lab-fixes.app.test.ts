import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import * as app from "../../../apps/mobile/src/lab/scoring";
import * as app2 from "../../../apps/mobile/src/lab/scoring2";
import { changeRow as appChangeRow } from "../../../apps/mobile/src/lab/practical/engine";
import { classView, placeInClass } from "./class";
import { BIAS_CASES, BIASES, biasRight } from "./experiments";
import { hiddenIds, markRows, marksFrom, NO_MARK, parseMark } from "./marks";
import type { Planned, RunSummary, TrialRow } from "./practical";
import { CHANGE, CHANGE_FLOOR, CHANGE_MARGIN, CHANGE_WHOLE, changeRow, oldChangeRun, rawK } from "./practicals/change";
import { REACTION, REACTION_MARGIN } from "./practicals/reaction";
import { SIGNAL, SIGNAL_MARGIN } from "./practicals/signal";
import * as web from "./scoring";
import * as web2 from "./scoring2";

/* ---------------------------------------------------------- spot the change */

type Say = (t: Planned, rand: () => number) => "same" | "changed";
const perfect: Say = (t) => t.answer as "same" | "changed";
const always: Say = () => "changed";
const guess: Say = (_, r) => (r() < 0.5 ? "changed" : "same");
const run = (say: Say, seed: number, p = CHANGE) => {
  const rand = web.seeded(seed + 999);
  return p.summarise(p.plan(seed).map((t) => changeRow(t, say(t, rand))), "timed");
};
const seeds = Array.from({ length: 300 }, (_, i) => i + 1);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe.each([["one square back", CHANGE, 1], ["all squares back (old app builds)", CHANGE_WHOLE, 0]] as const)("Spot the change: %s", (_, p, probe) => {
  it("a perfect player holds every square", () => {
    const s = run(perfect, 3, p);
    expect(s.measures).toMatchObject({ probe, k2: 2, k4: 4, k6: 6, k8: 8, k: 7 });
    expect(CHANGE.report.supported(s)).toBe(false);
  });
  it("always saying changed earns nothing", () => {
    const s = run(always, 3, p);
    expect(s.measures).toMatchObject({ k2: 0, k4: 0, k6: 0, k8: 0, k: 0 });
    expect(CHANGE.report.supported(s)).toBe(false);
  });
  it("a guesser scores near zero and is rarely told the idea was supported", () => {
    const all = seeds.map((x) => run(guess, x, p));
    expect(avg(all.map((s) => s.measures.k))).toBeLessThan(1.5);
    expect(all.filter((s) => CHANGE.report.supported(s)).length / all.length).toBeLessThan(0.06);
  });
  it("half the displays of each size change", () => {
    const plan = p.plan(5).filter((t) => !t.p);
    for (const n of ["n2", "n4", "n6", "n8"]) expect(plan.filter((t) => t.c === n && t.answer === "changed").length).toBe(plan.filter((t) => t.c === n).length / 2);
  });
});

describe("Spot the change: which formula", () => {
  it("someone who holds exactly 3 squares and guesses the rest gets K = 3 from the right formula", () => {
    // One square back: it is among the 3 held with chance 3/8, otherwise a coin toss.
    expect(rawK(8, 3 / 8 + (5 / 8) * 0.5, (5 / 8) * 0.5, true)).toBeCloseTo(3);
    // All back: a held change is seen; a same display is still a coin toss.
    expect(rawK(8, 3 / 8 + (5 / 8) * 0.5, 0.5, false)).toBeCloseTo(3);
  });
  it("marks runs saved before the fix, and only those", () => {
    expect(oldChangeRun({ k: 3.3 })).toBe(true);
    expect(oldChangeRun(run(perfect, 1).measures)).toBe(false);
    expect(oldChangeRun(undefined)).toBe(false);
  });
  it("only one-square runs count in the class numbers", () => {
    const view = classView(CHANGE.classSpec, null);
    expect(placeInClass(run(perfect, 1), view, CHANGE.classSpec)?.counted).toBe(true);
    expect(placeInClass(run(perfect, 1, CHANGE_WHOLE), view, CHANGE.classSpec)?.counted).toBe(false);
  });
  it("the app stores a trial exactly as the website does", () => {
    for (const p of [CHANGE, CHANGE_WHOLE]) for (const t of p.plan(4)) expect(appChangeRow(t as never, "changed")).toEqual(changeRow(t, "changed"));
  });
  it("needs a real drop, and better than guessing with 2 squares", () => {
    const s = run(perfect, 1);
    const with2 = (acc2: number, drop: number): RunSummary => ({ ...s, measures: { ...s.measures, acc2, drop } });
    expect(CHANGE.report.supported(with2(100, CHANGE_MARGIN))).toBe(true);
    expect(CHANGE.report.supported(with2(100, CHANGE_MARGIN - 1))).toBe(false);
    expect(CHANGE.report.supported(with2(CHANGE_FLOOR - 1, 40))).toBe(false);
  });
});

describe.each([["website", web], ["app", app]] as const)("shorter Spot the change, %s copy", (_, m) => {
  const trials = (say: (changed: boolean) => boolean) => [2, 4, 6].flatMap((setSize) => [true, true, false, false].map((changed) => ({ setSize, changed, saidChanged: say(changed) })));
  it("perfect player, always changed, always same", () => {
    expect(m.overallK(trials((c) => c))).toBe(5);
    expect(m.overallK(trials(() => true))).toBe(0);
    expect(m.overallK(trials(() => false))).toBe(0);
  });
  it("uses the two largest sizes, never the highest K", () => {
    const t = trials((c) => c).map((x) => (x.setSize === 6 ? { ...x, saidChanged: true } : x));
    expect(m.cowanK(t).map((x) => x.k)).toEqual([2, 4, 0]);
    expect(m.overallK(t)).toBe(2);
  });
});

/* ------------------------------------------------------------- bias spotter */

describe("Bias spotter", () => {
  const find = (id: string) => BIAS_CASES.find((c) => c.id === id)!;
  it("accepts both right answers, and nothing else", () => {
    const right = (id: string) => BIASES.filter((b) => biasRight(find(id), b)).sort();
    expect(right("b1")).toEqual(["Anchoring", "Diagnostic overshadowing"]);
    expect(right("b7")).toEqual(["Anchoring", "Representativeness"]);
    for (const c of BIAS_CASES.filter((x) => !x.also)) expect(right(c.id)).toEqual([c.bias]);
  });
  it("shows the helpline beside every case that mentions suicide", () => {
    for (const c of BIAS_CASES) expect(!!c.support).toBe(/suicid/i.test(c.text));
    expect(find("b6").support).toBe(true);
  });
  it("app builds up to 304 never offer a second right answer as a wrong one", () => {
    const rand = web.seeded(11); // how those builds pick their options
    for (const c of BIAS_CASES) {
      const options: string[] = web.shuffle([c.bias, ...web.shuffle(BIASES.filter((x) => x !== c.bias), rand).slice(0, 3)], rand);
      if (c.also) expect(options).not.toContain(c.also);
    }
  });
});

/* ----------------------------------------------------------- reward schedules */

describe.each([["website", web], ["app", app]] as const)("Reward schedules, %s copy", (_, m) => {
  const after = (history: web.RewardHistory) => m.simulateSchedule({ schedule: "EXT", value: 1, seconds: 60, history, seed: 11 }).total;
  it("each rule fades at its own rate: every press first, variable ratio last", () => {
    const order = (["CRF", "FI", "FR", "VI", "VR"] as const).map(after);
    for (let i = 1; i < order.length; i++) expect(order[i]).toBeGreaterThan(order[i - 1]);
  });
  it("gives a reason that is true of the rule", () => {
    expect(m.fadeReason("FR")).not.toMatch(/unpredictable/);
    expect(m.fadeReason("VR")).toMatch(/unpredictable/);
  });
});

/* ------------------------------------------------------------- guess margins */

describe("guess margins", () => {
  const base = (measures: Record<string, number>, usable = true) => ({ mode: "timed", usable, diff: 0, conditions: [], measures }) as unknown as RunSummary;
  it("reaction time needs a slope past the margin", () => {
    const s = (slope: number) => REACTION.report.supported(base({ slope, rt1: 300, rt4: 300 + 2 * slope }));
    expect([s(-5), s(1), s(REACTION_MARGIN - 1), s(REACTION_MARGIN)]).toEqual([false, false, false, true]);
    expect(REACTION.report.supported(base({ slope: 50, rt1: 300, rt4: 400 }, false))).toBe(false);
  });
  it("signal detection: guessers rarely pass, someone who sees it does", () => {
    const play = (seed: number, see: number) => {
      const rand = web.seeded(seed);
      const rows: TrialRow[] = SIGNAL.plan(seed).map((t) => {
        const said = rand() < see ? t.answer : t.pads[rand() < 0.5 ? 0 : 1];
        return { c: t.c, b: t.b, ...(t.p ? { p: true } : {}), rt: 600, ok: said === t.answer, r: said };
      });
      return SIGNAL.summarise(rows, "timed");
    };
    const passes = (see: number) => seeds.filter((x) => SIGNAL.report.supported(play(x, see))).length / seeds.length;
    expect(passes(0)).toBeLessThan(0.06);
    expect(passes(0.8)).toBeGreaterThan(0.95);
    expect(SIGNAL.report.supported(base({ dprime: SIGNAL_MARGIN - 0.01 }))).toBe(false);
  });
});

/* ------------------------------------------------- design, and the slider one */

describe.each([["website", web2], ["app", app2]] as const)("Design the study and Why did they do it, %s copy", (_, m) => {
  it("two apps mask nothing when there is only one app", () => {
    const d = { sample: "random", size: "large", assign: "random", blind: "masked", measure: "prepost" } as const;
    expect(m.openThreats({ ...d, control: "none" }).has("demand")).toBe(true);
    expect(m.openThreats({ ...d, control: "waitlist" }).has("demand")).toBe(true);
    expect(m.openThreats({ ...d, control: "active" }).size).toBe(0);
  });
  it("says where the rating moved to, whichever way it went", () => {
    for (const s of [{ before: 70, after: 40 }, { before: 40, after: 60 }]) {
      expect(m.attributionLine(s)).toContain(`it moved to ${s.after}%`);
      expect(m.attributionLine(s)).not.toMatch(/fell/);
    }
  });
});

/* -------------------------------------------------------------------- marks */

describe("experiment marks", () => {
  it("nothing is hidden or checked until an admin says so", () => {
    expect(markRows({}).every((r) => !r.hidden && !r.checked)).toBe(true);
    for (const bad of [null, "x", { hidden: "yes", checked: 1 }]) expect(parseMark(bad)).toEqual(NO_MARK);
  });
  it("reads only its own rows", () => {
    const m = marksFrom([{ key: "lab_experiment:stroop", value: { hidden: true } }, { key: "signatures", value: { hidden: true } }]);
    expect(hiddenIds(m)).toEqual(["stroop"]);
  });
});
