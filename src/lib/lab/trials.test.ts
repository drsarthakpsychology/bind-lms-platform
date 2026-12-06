import { describe, expect, it } from "vitest";
import type { Planned, TrialRow } from "./practical";
import { balancedOrder, capTrials, classify, conditionStats, enoughKept, inputType, RUN_START, runStep, seeded, shuffled, type RunEvent, type RunState } from "./trials";

const CUT = { fastMs: 200, slowMs: 3000, timeoutMs: 4000 };
const trial = (c: string, answer: string, p = false): Planned => ({ c, b: 0, p, stim: { t: "word", text: "red", ink: "#00f", inkName: "blue" }, answer, pads: ["red", "blue"], fore: 500 });
const play = (plan: Planned[], events: RunEvent[], from: RunState = RUN_START) => events.reduce((s, e) => runStep(s, plan, e), from);

describe("trial runner: timing marks", () => {
  const plan = [trial("clash", "blue", true), trial("match", "red")];

  it("times a press from the moment the stimulus is visible, not from when it was put in the page", () => {
    const s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 1016.7 }, { type: "answer", pad: "blue", t: 1516.7, via: "touch" }]);
    expect(s.rows).toEqual([{ c: "clash", b: 0, rt: 500, ok: true, s: "red/blue", r: "blue", p: true }]);
    expect(s.phase).toBe("gap");
  });

  it("ignores a press made before the stimulus has been painted", () => {
    const s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "answer", pad: "blue", t: 1000 }]);
    expect(s.rows).toHaveLength(0);
    expect(s.phase).toBe("stim");
    expect(s.shownAt).toBeNull();
  });

  it("only the first 'shown' starts the clock", () => {
    const s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 100 }, { type: "shown", t: 900 }, { type: "answer", pad: "red", t: 1000 }]);
    expect(s.rows[0].rt).toBe(900);
    expect(s.rows[0].ok).toBe(false);
  });

  it("a press during the wait is a false start, not a trial", () => {
    const s = play(plan, [{ type: "begin" }, { type: "answer", pad: "blue", t: 5 }]);
    expect(s.falseStarts).toBe(1);
    expect(s.rows).toHaveLength(0);
    expect(s.phase).toBe("wait");
  });

  it("a second press on the same trial is ignored", () => {
    const s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 0 }, { type: "answer", pad: "blue", t: 400 }, { type: "answer", pad: "red", t: 450 }]);
    expect(s.rows).toHaveLength(1);
  });

  it("a pad that is not offered on this trial is ignored", () => {
    const s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 0 }, { type: "answer", pad: "green", t: 400 }]);
    expect(s.rows).toHaveLength(0);
  });

  it("no answer in time is a miss, and the run moves on to done", () => {
    let s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 0 }, { type: "timeout" }, { type: "next" }]);
    expect(s.rows[0]).toMatchObject({ miss: true, ok: false, p: true });
    expect(s.at).toBe(1);
    expect(s.phase).toBe("wait");
    s = play(plan, [{ type: "present" }, { type: "shown", t: 10 }, { type: "answer", pad: "red", t: 610, via: "keyboard" }, { type: "next" }], s);
    expect(s.phase).toBe("done");
    expect(s.rows[1]).toEqual({ c: "match", b: 0, rt: 600, ok: true, s: "red/blue", r: "red" });
  });

  it("a reset (the page was hidden) drops the trial in progress without recording it", () => {
    let s = play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 100 }, { type: "reset" }]);
    expect(s).toMatchObject({ phase: "wait", shownAt: null, at: 0, rows: [] });
    s = play(plan, [{ type: "timeout" }, { type: "answer", pad: "blue", t: 99999 }], s);
    expect(s.rows).toHaveLength(0);
    s = play(plan, [{ type: "present" }, { type: "shown", t: 50_000 }, { type: "answer", pad: "blue", t: 50_450 }], s);
    expect(s.rows[0].rt).toBe(450);
    const gap = play(plan, [{ type: "reset" }], s);
    expect(gap).toBe(s);
  });

  it("never changes the state it was given", () => {
    const before = JSON.stringify(RUN_START);
    play(plan, [{ type: "begin" }, { type: "present" }, { type: "shown", t: 0 }, { type: "answer", pad: "blue", t: 400, via: "mouse" }]);
    expect(JSON.stringify(RUN_START)).toBe(before);
  });

  it("names the input type", () => {
    expect(inputType({})).toBe("none");
    expect(inputType({ touch: 40 })).toBe("touch");
    expect(inputType({ keyboard: 39, mouse: 1 })).toBe("keyboard");
    expect(inputType({ touch: 20, keyboard: 20 })).toBe("mixed");
  });
});

describe("trial runner: seeded order", () => {
  it("the same seed gives the same order", () => {
    expect(shuffled([1, 2, 3, 4, 5, 6], seeded(9))).toEqual(shuffled([1, 2, 3, 4, 5, 6], seeded(9)));
    expect(shuffled([1, 2, 3, 4, 5, 6], seeded(9))).not.toEqual(shuffled([1, 2, 3, 4, 5, 6], seeded(10)));
  });

  it("never runs the same condition more than three times in a row, and keeps every item", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const items = [...Array.from({ length: 20 }, () => "a"), ...Array.from({ length: 20 }, () => "b")];
      const out = balancedOrder(items, (x) => x, seeded(seed), 3);
      expect(out.filter((x) => x === "a")).toHaveLength(20);
      expect(out).toHaveLength(40);
      expect(out.join("")).not.toMatch(/aaaa|bbbb/);
    }
  });
});

describe("trial runner: cut-offs", () => {
  const row = (o: Partial<TrialRow>): TrialRow => ({ c: "match", b: 0, ok: true, rt: 600, ...o });

  it("sorts each trial: practice, error, too fast, too slow, kept", () => {
    expect(classify(row({ p: true, rt: 50 }), CUT)).toBe("practice");
    expect(classify(row({ ok: false }), CUT)).toBe("error");
    expect(classify(row({ rt: 199 }), CUT)).toBe("fast");
    expect(classify(row({ rt: 200 }), CUT)).toBe("kept");
    expect(classify(row({ rt: 3000 }), CUT)).toBe("kept");
    expect(classify(row({ rt: 3001 }), CUT)).toBe("slow");
    expect(classify(row({ miss: true, ok: false, rt: undefined }), CUT)).toBe("slow");
  });

  it("means and SDs use kept trials only, and count what was left out", () => {
    const rows = [row({ rt: 500 }), row({ rt: 700 }), row({ rt: 120 }), row({ rt: 5000 }), row({ ok: false, rt: 650 }), row({ p: true, rt: 9999 }), row({ c: "clash", rt: 900 })];
    const [match, clash] = conditionStats(rows, [{ id: "match", label: "Match" }, { id: "clash", label: "Clash" }], CUT);
    expect(match).toEqual({ id: "match", label: "Match", n: 5, kept: 2, errors: 1, tooFast: 1, tooSlow: 1, mean: 600, sd: 141 });
    expect(clash).toMatchObject({ n: 1, kept: 1, mean: 900, sd: 0 });
  });

  it("a condition needs at least five kept trials and at least half of its trials", () => {
    const base = { id: "x", label: "x", errors: 0, tooFast: 0, tooSlow: 0, mean: 0, sd: 0 };
    expect(enoughKept({ ...base, n: 20, kept: 10 })).toBe(true);
    expect(enoughKept({ ...base, n: 20, kept: 9 })).toBe(false);
    expect(enoughKept({ ...base, n: 6, kept: 4 })).toBe(false);
  });
});

describe("trial runner: storage cap", () => {
  it("leaves a normal run alone", () => {
    const rows: TrialRow[] = Array.from({ length: 46 }, (_, i) => ({ c: "match", b: 0, rt: 600 + i, ok: true, s: "red/red", r: "red" }));
    expect(capTrials(rows)).toEqual(rows);
    expect(JSON.stringify(rows).length).toBeLessThan(6000);
  });

  it("shrinks an oversized run under the cap, practice first", () => {
    const rows: TrialRow[] = Array.from({ length: 900 }, (_, i) => ({ c: "match", b: 0, rt: 600, ok: true, s: "x".repeat(40), r: "red", p: i < 10 }));
    const out = capTrials(rows, 5000);
    expect(JSON.stringify(out).length).toBeLessThanOrEqual(5000);
    expect(out.some((r) => r.p)).toBe(false);
    expect(out.length).toBeGreaterThan(0);
  });
});
