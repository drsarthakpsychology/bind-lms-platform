import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { emptyState, LAB_XP, normalise, recordLabPractical, recordLabRun } from "@/lib/learn/engine";
import { moduleById } from "@/lib/study";
import { EXPERIMENTS } from "../experiments";
import { EXPERIMENTS_3, WEB_EXPERIMENTS, webExperimentById } from "../experiments3";
import type { Planned, Practical, RunSummary, TrialRow } from "../practical";
import { STAGES } from "../practical";
import { gradeReport } from "../report";
import { LAB_SOURCES, sourcesFor } from "../sources";
import { checkStep } from "../walk";
import { labKind, METHOD_EXERCISES, practicalById, PRACTICALS } from "./index";
import { MULLER, ML_STANDARD } from "./muller";
import { REACTION } from "./reaction";
import { LIST_LEN, positionsToText, SERIAL, SERIAL_MARGIN } from "./serial";
import { pairedPlan } from "./shared";
import { RINGS, SIGNAL, zTable } from "./signal";
import { STROOP, STROOP_MARGIN_MS } from "./stroop";

const scored = (p: Planned[]) => p.filter((t) => !t.p);
const count = (p: Planned[], c: string) => scored(p).filter((t) => t.c === c).length;
const sample = (p: Practical, seed = 7): RunSummary => p.summarise(p.sampleRows(seed), "sample");
const DASH = /[–—]/;

describe("practicals: the catalogue", () => {
  it("seven practicals, each tied to a Lab experiment, in six stages", () => {
    expect(PRACTICALS.map((p) => p.id)).toEqual(["stroop", "reaction-time", "signal-detection", "serial-position", "muller-lyer", "digit-span", "change-detection"]);
    for (const p of PRACTICALS) expect(webExperimentById(p.id), p.id).toBeDefined();
    expect(STAGES.map((s) => s.id)).toEqual(["participant", "design", "data", "class", "stats", "report"]);
  });

  it("the app's twelve experiments are untouched and the two new ones are web only", () => {
    expect(EXPERIMENTS).toHaveLength(12);
    expect(WEB_EXPERIMENTS).toHaveLength(14);
    expect(EXPERIMENTS.some((e) => e.id === "reaction-time" || e.id === "signal-detection")).toBe(false);
    WEB_EXPERIMENTS.forEach((e, i) => expect(e.num).toBe(i + 1));
    expect(new Set(WEB_EXPERIMENTS.map((e) => e.id)).size).toBe(14);
  });

  it("the new experiments have checks, sources and real linked notes, and no dashes or citations in student text", () => {
    for (const e of EXPERIMENTS_3) {
      expect(e.checks).toHaveLength(3);
      for (const c of e.checks) expect(c.answer).toBeLessThan(c.options.length);
      expect(sourcesFor(e.id).refs.length).toBeGreaterThan(0);
      for (const r of e.related) expect(moduleById(r), `${e.id} to ${r}`).toBeDefined();
      const seen = [e.title, e.hook, e.question, ...e.steps, e.finding, ...e.theory, ...e.clinic, ...e.checks.flatMap((c) => [c.q, ...c.options, c.why]), e.reflect];
      for (const t of seen) {
        expect(t, t).not.toMatch(DASH);
        expect(t, t).not.toMatch(/\(\d{4}\)|et al/);
      }
    }
  });

  it("the experiment lists carry no sources or review notes, they live in the server-only file", () => {
    for (const e of WEB_EXPERIMENTS) {
      expect(e).not.toHaveProperty("refs");
      expect(e).not.toHaveProperty("bookRefs");
      expect(e).not.toHaveProperty("review");
      expect(JSON.stringify(e)).not.toContain(sourcesFor(e.id).refs[0]);
    }
    expect(WEB_EXPERIMENTS.map((e) => e.id).sort()).toEqual(Object.keys(LAB_SOURCES).sort());
  });

  it("option-picking activities are method exercises, not practicals", () => {
    expect(METHOD_EXERCISES).toHaveLength(5);
    for (const id of METHOD_EXERCISES) {
      expect(labKind(id)).toBe("exercise");
      expect(practicalById(id)).toBeUndefined();
    }
    expect(labKind("stroop")).toBe("practical");
    expect(labKind("digit-span")).toBe("practical");
    expect(labKind("change-detection")).toBe("practical");
    expect(labKind("schedules")).toBe("experiment");
    expect(labKind("pavlov")).toBe("experiment");
  });
});

describe.each(PRACTICALS.map((p) => [p.id, p] as const))("practical %s", (_id, p) => {
  it("the same seed plans the same trials; a different seed does not", () => {
    expect(p.plan(11)).toEqual(p.plan(11));
    expect(p.plan(11)).not.toEqual(p.plan(12));
  });

  it("starts with practice, and practice is never scored", () => {
    const plan = p.plan(3);
    expect(plan[0].p).toBe(true);
    expect(plan.some((t) => !t.p)).toBe(true);
    const rows: TrialRow[] = [{ c: p.conditions[0].id, b: 0, p: true, rt: 400, ok: true, r: "yes", v: 200, s: "1".repeat(LIST_LEN) }];
    const s = p.summarise(rows, "timed");
    expect(s.conditions.every((c) => c.n === 0)).toBe(true);
    expect(s.usable).toBe(false);
    expect(s.diff).toBeNull();
  });

  it("every answer pad on a trial exists", () => {
    for (const t of p.plan(5)) {
      for (const id of t.pads) expect(p.pads[id], id).toBeDefined();
      if (t.pads.length) expect(t.pads).toContain(t.answer);
    }
  });

  it("the sample data set gives a usable run with every later stage filled in", () => {
    const s = sample(p);
    expect(s.usable).toBe(true);
    expect(s.mode).toBe("sample");
    expect(typeof s.diff).toBe("number");
    const view = p.data(s);
    expect(view.tables.length).toBeGreaterThan(0);
    expect(view.exclusions.length).toBeGreaterThan(0);
    expect(view.reading.length).toBeGreaterThan(10);
    for (const t of view.tables) for (const r of t.rows) expect(r).toHaveLength(t.head.length);
    expect(Object.keys(p.headline(s)).length).toBeGreaterThan(0);
    expect(Object.keys(p.headline(s)).length).toBeLessThanOrEqual(12);
  });

  it("every statistics step can be answered, has a hint and shows its working", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const plan = p.stats(sample(p, seed));
      expect(plan.steps.length).toBeGreaterThanOrEqual(6);
      expect(new Set(plan.steps.map((s) => s.id)).size).toBe(plan.steps.length);
      for (const step of plan.steps) {
        expect(step.hints.length, step.id).toBeGreaterThan(0);
        expect(step.working.length, step.id).toBeGreaterThan(3);
        if (step.kind === "number") {
          expect(Number.isFinite(step.answer), step.id).toBe(true);
          expect(checkStep(step, step.answer.toFixed(step.dp))).toBe("right");
        } else {
          expect(step.answer).toBeGreaterThanOrEqual(0);
          expect(step.answer).toBeLessThan(step.options.length);
          expect(checkStep(step, step.answer)).toBe("right");
        }
      }
      for (const t of plan.tables) for (const r of t.rows) expect(r).toHaveLength(t.head.length);
    }
  });

  it("a run that is not usable still gives a plan and a view without breaking", () => {
    const empty = p.summarise([], "timed");
    expect(empty.usable).toBe(false);
    expect(() => p.stats(empty)).not.toThrow();
    expect(() => p.data(empty)).not.toThrow();
    expect(() => gradeReport({ aim: "", method: "", results: "", discussion: "" }, p.report, empty)).not.toThrow();
  });

  it("the design questions have right answers, real controls and things that were not controlled", () => {
    const d = p.design;
    for (const q of [d.design, d.iv, d.dv]) {
      expect(q.options.length).toBe(4);
      expect(q.answer).toBeLessThan(q.options.length);
    }
    expect(d.controls.options.filter((o) => o.ok).length).toBeGreaterThanOrEqual(3);
    expect(d.controls.options.filter((o) => !o.ok).length).toBeGreaterThanOrEqual(2);
    expect(d.hypothesis.needs).toHaveLength(3);
  });

  it("the class sample is big enough and is not all one sign", () => {
    expect(p.classSpec.sample.length).toBeGreaterThanOrEqual(20);
    expect(p.classSpec.sample.some((v) => v > 0)).toBe(true);
  });

  it("no en or em dashes anywhere a student reads", () => {
    const s = sample(p);
    const text = JSON.stringify([p.intro, p.design, p.data(s), p.stats(s), p.report.guide, p.classSpec.label, p.classSpec.meaning, p.variants ?? [], p.conditions, Object.values(p.pads)]);
    expect(text).not.toMatch(DASH);
  });

  it("the summary is small enough to live in the saved record, and survives a save and load", () => {
    const s = sample(p);
    expect(JSON.stringify(s).length).toBeLessThan(1500);
    let st = recordLabRun(emptyState(), p.id, p.headline(s), "2026-12-06");
    st = recordLabPractical(st, p.id, { ...s, input: "touch", device: "phone", runId: "r1", stage: 2 });
    const back = normalise(JSON.parse(JSON.stringify(st)));
    expect(back.lab[p.id].practical).toMatchObject({ mode: "sample", usable: true, diff: s.diff, measures: s.measures, stage: 2, input: "touch" });
    expect(p.stats(back.lab[p.id].practical as RunSummary)).toEqual(p.stats(s));
  });
});

describe("Stroop", () => {
  it("6 practice trials then 20 match and 20 clash, in both versions", () => {
    for (const v of ["colour", "shape"]) {
      const plan = STROOP.plan(4, v);
      expect(plan.filter((t) => t.p)).toHaveLength(6);
      expect(count(plan, "match")).toBe(20);
      expect(count(plan, "clash")).toBe(20);
      for (const t of plan) {
        if (t.stim.t === "word") expect(t.stim.text === t.stim.inkName).toBe(t.c === "match");
        if (t.stim.t === "shape") expect(t.stim.text === t.stim.shape).toBe(t.c === "match");
        expect(t.stim.t).toBe(v === "shape" ? "shape" : "word");
      }
    }
  });

  it("the shape version needs no colour: the answer is the shape", () => {
    const t = STROOP.plan(4, "shape")[0];
    expect(t.stim.t === "shape" && t.answer === t.stim.shape).toBe(true);
    expect(STROOP.pads[t.answer].swatch).toBeUndefined();
  });

  it("the effect is the clash mean minus the match mean, on kept trials", () => {
    const rows: TrialRow[] = [
      ...Array.from({ length: 20 }, () => ({ c: "match", b: 0, rt: 600, ok: true })),
      ...Array.from({ length: 18 }, () => ({ c: "clash", b: 0, rt: 720, ok: true })),
      { c: "clash", b: 0, rt: 150, ok: true },
      { c: "clash", b: 0, rt: 900, ok: false },
    ];
    const s = STROOP.summarise(rows, "timed", "colour");
    expect(s.measures).toMatchObject({ congruent: 600, incongruent: 720, effect: 120, errors: 1 });
    expect(s.conditions[1]).toMatchObject({ n: 20, kept: 18, tooFast: 1, errors: 1 });
    expect(s.diff).toBe(120);
    expect(STROOP.headline(s)).toEqual({ congruent: 600, incongruent: 720, effect: 120, errors: 1 });
  });

  it("an untimed run keeps slow answers and still leaves out impossible fast ones", () => {
    const rows: TrialRow[] = Array.from({ length: 20 }, (_, i) => [{ c: "match", b: 0, rt: 6000, ok: true }, { c: "clash", b: 0, rt: i ? 9000 : 50, ok: true }]).flat();
    const s = STROOP.summarise(rows, "untimed");
    expect(s.conditions[0].kept).toBe(20);
    expect(s.conditions[1]).toMatchObject({ kept: 19, tooFast: 1, tooSlow: 0 });
    expect(STROOP.summarise(rows, "timed").usable).toBe(false);
  });

  it("the lab group puts the student's own means in row one, or says it has none", () => {
    const own = pairedPlan({ first: "A", second: "B", unit: " ms", own: { first: 600, second: 700 }, group: [[610, 650], [620, 700], [600, 640]], positiveMeans: "x", ifReliable: "y", ifNot: "z" });
    expect(own.tables[0].rows[0].slice(0, 3)).toEqual(["You", 600, 700]);
    expect(own.steps[0]).toMatchObject({ id: "d1", answer: 100 });
    expect(own.dataNote).toContain("your own run");
    const none = STROOP.stats(STROOP.summarise([], "timed"));
    expect(none.tables[0].rows[0][0]).toBe("P1");
    expect(none.dataNote).toContain("sample participants");
  });
});

describe("Reaction time", () => {
  it("three blocks of 3 practice and 12 scored trials; every lamp lights equally often", () => {
    const plan = REACTION.plan(8);
    expect(plan).toHaveLength(45);
    for (const n of [1, 2, 4]) {
      const block = plan.filter((t) => t.c === `c${n}`);
      expect(block.filter((t) => t.p)).toHaveLength(3);
      const lit = scored(block).map((t) => (t.stim.t === "lamp" ? t.stim.lit : -1));
      for (let i = 0; i < n; i++) expect(lit.filter((x) => x === i)).toHaveLength(12 / n);
      expect(new Set(block.map((t) => t.b)).size).toBe(1);
    }
  });

  it("the wait before the lamp varies, and the block order changes with the seed", () => {
    expect(new Set(REACTION.plan(8).map((t) => t.fore)).size).toBeGreaterThan(10);
    const orders = new Set(Array.from({ length: 30 }, (_, s) => REACTION.plan(s + 1).filter((t) => t.b === 0)[0].c));
    expect(orders.size).toBe(3);
  });

  it("the slope is in ms per bit", () => {
    const rows: TrialRow[] = [1, 2, 4].flatMap((n, b) => Array.from({ length: 12 }, () => ({ c: `c${n}`, b, rt: 250 + 150 * Math.log2(n), ok: true })));
    const s = REACTION.summarise(rows, "timed");
    expect(s.measures).toMatchObject({ rt1: 250, rt2: 400, rt4: 550, slope: 150, intercept: 250 });
    expect(s.diff).toBe(150);
    const predict = REACTION.stats(s).steps.find((x) => x.id === "predict");
    expect(predict?.kind === "number" && predict.answer).toBe(700);
  });
});

describe("Signal detection", () => {
  it("4 practice trials then 20 with a target and 20 without; one gap at most", () => {
    const plan = SIGNAL.plan(2);
    expect(plan.filter((t) => t.p)).toHaveLength(4);
    expect(count(plan, "signal")).toBe(20);
    expect(count(plan, "noise")).toBe(20);
    for (const t of plan) {
      if (t.stim.t !== "rings") throw new Error("not rings");
      expect(t.stim.gaps).toHaveLength(RINGS);
      expect(t.stim.gaps.filter((g) => g >= 0)).toHaveLength(t.c === "signal" ? 1 : 0);
      expect(t.answer).toBe(t.c === "signal" ? "yes" : "no");
    }
  });

  it("counts hits, misses, false alarms and correct rejections, then d prime and criterion", () => {
    const rows: TrialRow[] = [
      ...Array.from({ length: 20 }, (_, i) => ({ c: "signal", b: 0, r: i < 16 ? "yes" : "no", ok: i < 16 })),
      ...Array.from({ length: 20 }, (_, i) => ({ c: "noise", b: 0, r: i < 4 ? "yes" : "no", ok: i >= 4 })),
    ];
    const s = SIGNAL.summarise(rows, "timed");
    expect(s.measures).toMatchObject({ hits: 16, misses: 4, fas: 4, crs: 16, hitRate: 0.8, faRate: 0.2, dprime: 1.68, criterion: 0 });
    const lean = SIGNAL.stats(s).steps.find((x) => x.id === "lean");
    expect(lean?.kind === "choice" && lean.answer).toBe(2);
  });

  it("a perfect run is corrected, not infinite, and the walk-through says so", () => {
    const rows: TrialRow[] = [...Array.from({ length: 20 }, () => ({ c: "signal", b: 0, r: "yes", ok: true })), ...Array.from({ length: 20 }, () => ({ c: "noise", b: 0, r: "no", ok: true }))];
    const s = SIGNAL.summarise(rows, "untimed");
    expect(s.measures.hitRate).toBe(0.975);
    expect(s.measures.dprime).toBe(3.92);
    expect(SIGNAL.stats(s).dataNote).toContain("correction");
  });

  it("the z table covers every rate 20 trials can give", () => {
    const t = zTable();
    expect(t.rows).toHaveLength(21);
    expect(t.rows[0]).toEqual(["0.025", "-1.96"]);
    expect(t.rows[10]).toEqual(["0.500", "0.00"]);
  });
});

describe("Serial position", () => {
  it("a practice list, then two immediate and two delayed lists of 10, no word twice", () => {
    const plan = SERIAL.plan(6);
    expect(plan.map((t) => t.c)).toEqual(["immediate", "immediate", "delayed", "delayed", "immediate"]);
    const words = plan.flatMap((t) => (t.stim.t === "list" ? t.stim.words : []));
    expect(new Set(words).size).toBe(words.length);
    expect(words).toHaveLength(44);
    for (const t of scored(plan)) if (t.stim.t === "list") expect(t.stim.sums.length > 0).toBe(t.c === "delayed");
  });

  it("the sums given as right really are right", () => {
    for (const t of SERIAL.plan(6)) {
      if (t.stim.t !== "list") continue;
      for (const s of t.stim.sums) {
        const [a, b, c] = s.text.match(/\d+/g)!.map(Number);
        expect(a + b === c).toBe(s.right);
      }
    }
  });

  it("scores start, middle and end of the list for each condition", () => {
    const row = (c: string, b: number, hit: string): TrialRow => ({ c, b, s: hit, v: hit.split("1").length - 1 });
    const s = SERIAL.summarise([row("immediate", 1, "1110000111"), row("immediate", 4, "1100000111"), row("delayed", 2, "1110000100"), row("delayed", 3, "1100000000")], "timed");
    expect(s.measures).toMatchObject({ primacy: 83, middle: 0, recency: 100, primacyDelayed: 83, recencyDelayed: 17, recencyDrop: 83 });
    expect(s.series?.immediate).toEqual([100, 100, 50, 0, 0, 0, 0, 100, 100, 100]);
    expect(SERIAL.headline(s)).toMatchObject({ primacy: 83, middle: 0, recency: 100 });
    expect(positionsToText([true, false, true])).toBe("101");
  });
});

describe("Müller-Lyer", () => {
  it("one practice run, then 4 ascending and 4 descending runs that start on the right side of the standard", () => {
    const plan = MULLER.plan(5);
    expect(plan).toHaveLength(9);
    expect(count(plan, "asc")).toBe(4);
    expect(count(plan, "desc")).toBe(4);
    for (const t of plan) {
      if (t.stim.t !== "adjust") throw new Error("not adjust");
      expect(t.stim.standard).toBe(ML_STANDARD);
      if (t.c === "asc") expect(t.stim.start).toBeLessThan(ML_STANDARD - 40);
      else expect(t.stim.start).toBeGreaterThan(ML_STANDARD + 40);
    }
  });

  it("PSE is the mean of the ascending and descending means; constant error is PSE minus the standard", () => {
    const rows: TrialRow[] = [...[170, 172, 174, 176].map((v, i) => ({ c: "asc", b: i, v })), ...[180, 182, 184, 186].map((v, i) => ({ c: "desc", b: i, v }))];
    const s = MULLER.summarise(rows, "timed");
    expect(s.measures).toMatchObject({ meanAsc: 173, meanDesc: 183, pse: 178, ce: 18, cePct: 11.3 });
    expect(s.diff).toBe(11.3);
    expect(MULLER.headline(s).finsOut).toBe(11.3);
    const read = MULLER.stats(s).steps.find((x) => x.id === "read");
    expect(read?.kind === "choice" && read.answer).toBe(0);
    expect(MULLER.report.supported(s)).toBe(true);
  });
});

describe("is the hypothesis supported: the student's own data decides, never the made-up group", () => {
  const stroop = (match: number, clash: number) =>
    STROOP.summarise([...Array.from({ length: 20 }, () => ({ c: "match", b: 0, rt: match, ok: true })), ...Array.from({ length: 20 }, () => ({ c: "clash", b: 0, rt: clash, ok: true }))], "timed");
  const serial = (now: string, later: string) => SERIAL.summarise([{ c: "immediate", b: 1, s: now }, { c: "immediate", b: 4, s: now }, { c: "delayed", b: 2, s: later }, { c: "delayed", b: 3, s: later }], "timed");

  it("Stroop: a gap under the margin is not supported, even though the lab group t is reliable", () => {
    const small = stroop(650, 650 + STROOP_MARGIN_MS - 1);
    const decide = STROOP.stats(small).steps.find((x) => x.id === "decide");
    expect(decide?.kind === "choice" && decide.answer).toBe(0);
    expect(STROOP.report.supported(small)).toBe(false);
    expect(STROOP.report.supported(stroop(650, 650 + STROOP_MARGIN_MS))).toBe(true);
    expect(STROOP.report.supported(stroop(700, 640))).toBe(false);
    expect(STROOP.report.supported(STROOP.summarise([], "timed"))).toBe(false);
  });

  it("serial position: needs at least one word in six fewer after the delay", () => {
    expect(SERIAL_MARGIN).toBe(17);
    expect(SERIAL.report.supported(serial("1110000111", "1110000110"))).toBe(true);
    expect(SERIAL.report.supported(serial("1110000111", "1110000111"))).toBe(false);
    expect(SERIAL.report.supported(serial("1110000100", "1110000111"))).toBe(false);
  });

  it("every practical says on screen what the verdict is based on", () => {
    for (const p of PRACTICALS) expect(p.report.basis.length, p.id).toBeGreaterThan(30);
    expect(STROOP.report.basis).toContain("made up");
    expect(SERIAL.report.basis).toContain("made up");
  });

  it("the lab group is never called evidence about people, and its size is not hard-coded", () => {
    const withOwn = STROOP.stats(stroop(650, 740));
    const read = withOwn.steps.find((x) => x.id === "read")!;
    expect(read.working).toContain("shows how the test works, not what is true of people");
    expect(read.working).toContain("the other 7 are made up for practice");
    expect(read.kind === "choice" && read.options[1]).toBe("It shows how the test works; a real class sample is needed to test the hypothesis");
    expect(withOwn.dataNote).toBe("Row one is your own run. P1 to P7 are sample participants, made up for practice.");
    const none = STROOP.stats(STROOP.summarise([], "timed"));
    expect(none.steps.find((x) => x.id === "read")!.working).toContain("All rows are made up for practice");
    const text = JSON.stringify([withOwn, none, SERIAL.stats(serial("1110000111", "1110000100"))]);
    expect(text).not.toMatch(/eight people/);
    expect(text).toContain("statistically significant, p < .05, two-tailed");
    expect(text).toContain("at least as big as");
  });
});

describe("saved record: older records still load", () => {
  it("a record saved before practicals existed loads unchanged", () => {
    const old = { ...emptyState(), lab: { stroop: { runs: 2, first: "2026-10-01", last: "2026-10-05", result: { effect: 90 }, check: { right: 2, total: 3 }, recheck: { step: 1, due: "2026-10-15" }, reflected: true } } };
    const back = normalise(JSON.parse(JSON.stringify(old)));
    expect(back.lab.stroop).toEqual(old.lab.stroop);
    expect("practical" in back.lab.stroop).toBe(false);
  });

  it("a broken practical is dropped but the record is kept", () => {
    const st = { ...emptyState(), lab: { stroop: { runs: 1, first: "2026-10-01", last: "2026-10-01", result: {}, check: null, recheck: { step: 0, due: "2026-10-04" }, reflected: false, practical: { mode: "hacked", measures: "x" } } } };
    const back = normalise(JSON.parse(JSON.stringify(st)));
    expect(back.lab.stroop.runs).toBe(1);
    expect(back.lab.stroop.practical).toBeUndefined();
  });

  it("stage progress only moves forward, a new run resets the later stages, and nothing is paid twice", () => {
    const s = sample(STROOP);
    let st = recordLabRun(emptyState(), "stroop", STROOP.headline(s), "2026-12-06");
    const xp = st.xp;
    st = recordLabPractical(st, "stroop", { ...s, stage: 1 });
    st = recordLabPractical(st, "stroop", { design: { right: 3, total: 4 }, stage: 4 });
    st = recordLabPractical(st, "stroop", { stage: 2 });
    expect(st.lab.stroop.practical).toMatchObject({ stage: 4, design: { right: 3, total: 4 } });
    expect(st.xp).toBe(xp);
    st = recordLabPractical(st, "stroop", { ...s, stage: 1 });
    expect(st.lab.stroop.practical?.stage).toBe(1);
    expect(st.lab.stroop.practical?.design).toBeUndefined();
    expect(recordLabPractical(emptyState(), "stroop", { stage: 3 })).toEqual(emptyState());
  });

  it("a sample data set is recorded but earns no points; a real run does", () => {
    const s = sample(STROOP);
    const unpaid = recordLabRun(emptyState(), "stroop", STROOP.headline(s), "2026-12-06", { paid: false });
    expect(unpaid.lab.stroop.runs).toBe(1);
    expect(unpaid.xp).toBe(0);
    expect(recordLabRun(emptyState(), "stroop", STROOP.headline(s), "2026-12-06").xp).toBeGreaterThan(0);
    expect(recordLabRun(unpaid, "stroop", STROOP.headline(s), "2026-12-08", { paid: false }).xp).toBe(0);
  });

  it("a sample data set does not use up the first-run points or that day's run points", () => {
    const s = sample(STROOP);
    const day = "2026-12-06";
    const unpaid = recordLabRun(emptyState(), "stroop", STROOP.headline(s), day, { paid: false });
    expect(unpaid.lab.stroop.paidOn).toBeNull();
    const real = recordLabRun(unpaid, "stroop", STROOP.headline(s), day);
    expect(real.xp).toBe(LAB_XP.firstRun);
    // A sample on a later day keeps the paid day, so a real run that day still earns the re-run points.
    const later = recordLabRun(real, "stroop", STROOP.headline(s), "2026-12-07", { paid: false });
    expect(later.lab.stroop.paidOn).toBe(day);
    expect(recordLabRun(later, "stroop", STROOP.headline(s), "2026-12-07").xp).toBe(LAB_XP.firstRun + LAB_XP.rerun);
    // Same day as a paid run: nothing more.
    expect(recordLabRun(real, "stroop", STROOP.headline(s), day).xp).toBe(LAB_XP.firstRun);
    // Saved and loaded again, the paid day is kept.
    expect(normalise(JSON.parse(JSON.stringify(unpaid))).lab.stroop.paidOn).toBeNull();
  });

  it("records saved before the paid day existed are read as paid on their last day", () => {
    const old = normalise({ lab: { stroop: { runs: 1, first: "2026-12-01", last: "2026-12-05", result: {}, check: null, recheck: { step: 0, due: "2026-12-04" }, reflected: false } } });
    expect(old.lab.stroop.paidOn).toBeUndefined();
    expect(recordLabRun(old, "stroop", {}, "2026-12-05").xp).toBe(0);
    expect(recordLabRun(old, "stroop", {}, "2026-12-06").xp).toBe(LAB_XP.rerun);
  });
});
