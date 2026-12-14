/**
 * SAMPLE answers for the six-stage Lab practicals (GET and POST
 * /lab/:id/practical/...), for the browser build only. Loaded only when
 * EXPO_PUBLIC_API_MODE is "mock" (via ./index, which src/api/mock/server.ts
 * requires only in mock builds), so a release build carries none of it.
 *
 * Everything here is made up for screenshots and tests. The tasks are short,
 * the design questions and their keys are one generic sample set (not the
 * website's marked content), and the class totals are a made-up sample class.
 * The shapes follow src/lab/practical/types.ts, which is the server contract
 * (src/lib/app-api/lab-practical.ts).
 */
import type { RawResponse } from "@/api/client";
import type { LabExperiment, LabRecord } from "@/lab/types";
import type { ClassOut, Cutoffs, DesignPart, DesignReveal, Pad, Planned, PracticalSpec, PracticalView, ReportGrade, ReportText, RunMode, RunOut, RunSummary, ShapeId, StepOut, TaskKind, Table, TrialRow } from "@/lab/practical/types";

/** The experiments that run as practicals, in the order the server lists them. */
export const PRACTICAL_IDS = ["stroop", "reaction-time", "signal-detection", "serial-position", "muller-lyer"] as const;
type PId = (typeof PRACTICAL_IDS)[number];

/** The two practicals that exist only in six-stage form (the server sends them only to builds that ask). Sample text. */
export const EXTRA_EXPERIMENTS: LabExperiment[] = [
  {
    id: "reaction-time",
    num: 13,
    title: "Simple and choice reaction time",
    area: "Attention",
    level: "Foundation",
    minutes: 12,
    hook: "One lamp, two lamps, four lamps. Measure what each extra choice costs you.",
    question: "Does it take longer to react when there are more things you might have to do?",
    steps: ["Press the lamp that lights up.", "Three blocks: one, two and four lamps.", "Then look at your own numbers."],
    finding: "Sample text for screenshots. Reaction time is usually shortest with one lamp and grows as the number of choices grows.",
    theory: ["Sample text. More choices mean more deciding before you press."],
    clinic: ["Sample text. Slowed reaction time is read together with the rest of an assessment, never alone."],
    evidence: { status: "Sample", note: "Made up for screenshots." },
    refs: [],
    checks: [{ q: "Which block should be fastest?", options: ["One lamp", "Four lamps"], answer: 0, why: "Sample answer: fewer choices, less deciding." }],
    reflect: "Sample prompt: what made the four lamp block harder for you?",
    related: ["stroop"],
  },
  {
    id: "signal-detection",
    num: 14,
    title: "Signal detection",
    area: "Perception",
    level: "Intermediate",
    minutes: 12,
    hook: "Was there a gap, or not? Separate how well you see from how easily you say yes.",
    question: "When a signal is faint, what decides your answer: your senses, or your willingness to say yes?",
    steps: ["Rings flash up. Say if one had a gap.", "Count your hits and false alarms.", "Then look at your own numbers."],
    finding: "Sample text for screenshots. People miss some faint signals and also report some that were never there.",
    theory: ["Sample text. Every look gives noisy evidence, so no rule for answering is right every time."],
    clinic: ["Sample text. Every screening decision trades misses against false alarms."],
    evidence: { status: "Sample", note: "Made up for screenshots." },
    refs: [],
    checks: [{ q: "What is a false alarm?", options: ["Saying yes when there was no gap", "Missing a gap"], answer: 0, why: "Sample answer: a yes on a trial with no target." }],
    reflect: "Sample prompt: did you lean towards yes or towards no?",
    related: ["stroop"],
  },
];

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const ok = <T,>(data: T): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (lo: number, hi: number, r: () => number) => lo + Math.floor(r() * (hi - lo + 1));
function shuffled<T>(xs: readonly T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
const mean = (xs: readonly number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sdOf = (xs: readonly number[]) => {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};
const round = (v: number, dp: number) => Math.round(v * 10 ** dp) / 10 ** dp;

/* ------------------------------------------------------------------ */
/* The five sample practicals                                          */
/* ------------------------------------------------------------------ */

type Def = {
  kind: TaskKind;
  conditions: { id: string; label: string }[];
  variants: { id: string; label: string; note: string }[] | null;
  pads: Record<string, Pad>;
  cutoffs: Cutoffs | null;
  flashMs: number | null;
  intro: PracticalSpec["intro"];
  /** The unit of the headline difference, and its decimals. */
  unit: string;
  dp: number;
  label: string;
  meaning: string;
  /** Sample class totals (made up): mean and sd of the headline difference. */
  classMean: number;
  classSd: number;
  plan: (seed: number, variant: string | null) => Planned[];
  /** Made-up trials for a student who chooses sample data. */
  sample: (seed: number) => TrialRow[];
};

const INKS = [
  { id: "red", css: "#c62828" },
  { id: "blue", css: "#1565c0" },
  { id: "green", css: "#2e7d32" },
  { id: "purple", css: "#6a1b9a" },
];
const SHAPES: ShapeId[] = ["circle", "square", "triangle", "star"];
const WORDS = ["marble", "bottle", "cotton", "spider", "pocket", "ribbon", "turtle", "walnut", "candle", "basket", "meadow", "button", "garden", "pillow", "window", "ladder"];
const LIST_LEN = 6;

const trial = (c: string, b: number, p: boolean, stim: Planned["stim"], answer: string, pads: string[], fore: number): Planned => ({ c, b, p, stim, answer, pads, fore });

function stroopPlan(seed: number, variant: string | null): Planned[] {
  const r = seeded(seed);
  const shape = variant === "shape";
  const names: string[] = shape ? SHAPES : INKS.map((i) => i.id);
  const one = (match: boolean, p: boolean) => {
    const real = names[between(0, names.length - 1, r)]!;
    const text = match ? real : names.filter((n) => n !== real)[between(0, names.length - 2, r)]!;
    const stim: Planned["stim"] = shape ? { t: "shape", text, shape: real as ShapeId } : { t: "word", text, ink: INKS.find((i) => i.id === real)!.css, inkName: real };
    return trial(match ? "match" : "clash", 0, p, stim, real, names, between(450, 750, r));
  };
  return [one(true, true), one(false, true), ...shuffled([...Array.from({ length: 5 }, () => one(true, false)), ...Array.from({ length: 5 }, () => one(false, false))], r)];
}

function reactionPlan(seed: number): Planned[] {
  const r = seeded(seed);
  const out: Planned[] = [];
  shuffled([1, 2, 4], r).forEach((n, b) => {
    const pads = Array.from({ length: n }, (_, i) => `${n}-${i}`);
    [true, false, false, false, false].forEach((p) => {
      const lit = between(0, n - 1, r);
      out.push(trial(`c${n}`, b, p, { t: "lamp", lit, of: n }, `${n}-${lit}`, pads, between(700, 1400, r)));
    });
  });
  return out;
}

function signalPlan(seed: number): Planned[] {
  const r = seeded(seed);
  const one = (signal: boolean, p: boolean) => {
    const target = signal ? between(0, 11, r) : -1;
    const gaps = Array.from({ length: 12 }, (_, i) => (i === target ? between(0, 7, r) * 45 : -1));
    return trial(signal ? "signal" : "noise", 0, p, { t: "rings", gaps, target }, signal ? "yes" : "no", ["yes", "no"], between(600, 1000, r));
  };
  return [one(true, true), one(false, true), ...shuffled([...Array.from({ length: 6 }, () => one(true, false)), ...Array.from({ length: 6 }, () => one(false, false))], r)];
}

function serialPlan(seed: number): Planned[] {
  const r = seeded(seed);
  const words = shuffled(WORDS, r);
  const sums = () =>
    Array.from({ length: 6 }, () => {
      const a = between(3, 9, r);
      const b = between(3, 9, r);
      const right = r() < 0.5;
      return { text: `${a} + ${b} = ${right ? a + b : a + b + 1}`, right };
    });
  const list = (c: string, b: number, p: boolean, from: number, len: number) => trial(c, b, p, { t: "list", words: words.slice(from, from + len), delayed: c === "delayed", sums: c === "delayed" ? sums() : [] }, "", [], 0);
  return [list("immediate", 0, true, 0, 3), list("immediate", 1, false, 3, LIST_LEN), list("delayed", 2, false, 9, LIST_LEN)];
}

function mullerPlan(seed: number): Planned[] {
  const r = seeded(seed);
  const run = (dir: "asc" | "desc", b: number, p: boolean) => trial(dir, b, p, { t: "adjust", standard: 160, start: dir === "asc" ? between(88, 112, r) : between(208, 232, r), dir }, "", [], 0);
  return [run("asc", 0, true), run("asc", 1, false), run("desc", 2, false), run("asc", 3, false), run("desc", 4, false)];
}

const reactionPads: Record<string, Pad> = Object.fromEntries([1, 2, 4].flatMap((n) => Array.from({ length: n }, (_, i) => [`${n}-${i}`, { id: `${n}-${i}`, label: n === 1 ? "Lamp" : `Lamp ${i + 1}`, key: String(i + 1) }] as const)));

const DEFS: Record<PId, Def> = {
  stroop: {
    kind: "choice",
    conditions: [
      { id: "match", label: "Match" },
      { id: "clash", label: "Clash" },
    ],
    variants: [
      { id: "colour", label: "Colours", note: "Press the ink colour of a colour word." },
      { id: "shape", label: "Shapes", note: "No colour needed. Press the shape, not the word inside it." },
    ],
    pads: {
      ...Object.fromEntries(INKS.map((c, i) => [c.id, { id: c.id, label: c.id, key: String(i + 1), swatch: c.css }])),
      ...Object.fromEntries(SHAPES.map((s, i) => [s, { id: s, label: s, key: String(i + 1), shape: s }])),
    },
    cutoffs: { fastMs: 200, slowMs: 3000, timeoutMs: 4000 },
    flashMs: null,
    intro: { task: ["A word appears. Press the button for its ink colour (or its shape), not for what the word says.", "Be as fast as you can without making mistakes."], size: "Sample version: 2 practice trials, then 10 that count.", untimed: "No time limit and no rush. Each word stays until you answer." },
    unit: " ms",
    dp: 0,
    label: "Clash minus match",
    meaning: "Above zero means slower on clash trials.",
    classMean: 78,
    classSd: 31,
    plan: (s, v) => stroopPlan(s, v),
    sample: (seed) => {
      const r = seeded(seed);
      return ["match", "clash"].flatMap((c) => Array.from({ length: 6 }, () => ({ c, b: 0, rt: Math.round((c === "clash" ? 735 : 650) + (r() - 0.5) * 160), ok: r() > 0.06 })));
    },
  },
  "reaction-time": {
    kind: "choice",
    conditions: [
      { id: "c1", label: "1 choice" },
      { id: "c2", label: "2 choices" },
      { id: "c4", label: "4 choices" },
    ],
    variants: null,
    pads: reactionPads,
    cutoffs: { fastMs: 100, slowMs: 1500, timeoutMs: 2500 },
    flashMs: null,
    intro: { task: ["A lamp lights up. Press the lamp that lit, as fast as you can.", "Three blocks: one, two and four lamps."], size: "Sample version: 3 blocks of 5 trials each. About 2 minutes.", untimed: "No time limit and no rush. Each lamp stays lit until you answer." },
    unit: " ms",
    dp: 0,
    label: "Four choices minus one choice",
    meaning: "Above zero means slower with more choices.",
    classMean: 190,
    classSd: 42,
    plan: (s) => reactionPlan(s),
    sample: (seed) => {
      const r = seeded(seed);
      return [1, 2, 4].flatMap((n) => Array.from({ length: 4 }, () => ({ c: `c${n}`, b: 0, rt: Math.round(290 + 95 * Math.log2(n) + (r() - 0.5) * 80), ok: true })));
    },
  },
  "signal-detection": {
    kind: "detect",
    conditions: [
      { id: "signal", label: "Target there" },
      { id: "noise", label: "No target" },
    ],
    variants: null,
    pads: { yes: { id: "yes", label: "Yes, a gap", key: "y" }, no: { id: "no", label: "No gap", key: "n" } },
    cutoffs: null,
    flashMs: 150,
    intro: { task: ["Rings flash up for a moment. Say if one of them had a gap.", "Sometimes there is no gap at all."], size: "Sample version: 2 practice trials, then 12 that count.", untimed: "The rings stay on screen until you answer." },
    unit: " points",
    dp: 0,
    label: "Correct on target trials minus correct on no target trials",
    meaning: "Above zero means you got target trials right more often.",
    classMean: 12,
    classSd: 14,
    plan: (s) => signalPlan(s),
    sample: (seed) => {
      const r = seeded(seed);
      return ["signal", "noise"].flatMap((c) => Array.from({ length: 8 }, () => ({ c, b: 0, ok: r() < (c === "signal" ? 0.75 : 0.85), r: "yes" })));
    },
  },
  "serial-position": {
    kind: "recall",
    conditions: [
      { id: "immediate", label: "Straight away" },
      { id: "delayed", label: "After a delay" },
    ],
    variants: null,
    pads: {},
    cutoffs: null,
    flashMs: null,
    intro: { task: ["Words appear one at a time. Remember as many as you can.", "Type the words you remember, in any order."], size: "Sample version: one short practice list, then 2 lists that count.", untimed: "The sums step is shortened and nothing is timed." },
    unit: " words",
    dp: 1,
    label: "Straight away minus after a delay",
    meaning: "Above zero means you recalled more words straight away.",
    classMean: 1.4,
    classSd: 0.9,
    plan: (s) => serialPlan(s),
    sample: (seed) => {
      const r = seeded(seed);
      return [
        { c: "immediate", b: 1, v: between(4, 6, r), s: "110011" },
        { c: "delayed", b: 2, v: between(2, 4, r), s: "100101" },
      ];
    },
  },
  "muller-lyer": {
    kind: "adjust",
    conditions: [
      { id: "asc", label: "Ascending" },
      { id: "desc", label: "Descending" },
    ],
    variants: null,
    pads: {},
    cutoffs: null,
    flashMs: null,
    intro: { task: ["Two lines are shown. Move the slider until the two lines look equal in length."], size: "Sample version: 1 practice setting, then 4 that count.", untimed: "There is no clock in this task." },
    unit: " units",
    dp: 1,
    label: "Descending minus ascending",
    meaning: "Above zero means you set the line longer when you started from a long line.",
    classMean: 8.5,
    classSd: 6,
    plan: (s) => mullerPlan(s),
    sample: (seed) => {
      const r = seeded(seed);
      return ["asc", "desc", "asc", "desc"].map((c, i) => ({ c, b: i + 1, v: Math.round(160 + (c === "asc" ? 14 : 24) + (r() - 0.5) * 10), s: "100" }));
    },
  },
};

const TITLES: Record<PId, string> = { stroop: "Stroop", "reaction-time": "Simple and choice reaction time", "signal-detection": "Signal detection", "serial-position": "Serial position", "muller-lyer": "Müller-Lyer illusion" };

/* ------------------------------------------------------------------ */
/* One sample set of design, statistics and report content             */
/* ------------------------------------------------------------------ */

const PARTS: DesignPart[] = ["design", "iv", "dv", "controls", "hypothesis"];

type DesignQ = { q: string; options: string[]; answer: number; why: string };
type Control = { text: string; ok: boolean; why: string };
function designFor(id: PId) {
  const d = DEFS[id];
  const labels = d.conditions.map((c) => c.label);
  const design: DesignQ = { q: "Sample question. You did every condition yourself. What is this design called?", options: ["Repeated measures", "Independent groups", "A case study"], answer: 0, why: "Sample answer: the same person gives a score in every condition." };
  const iv: DesignQ = { q: "Sample question. What did the experimenter change on purpose?", options: [`The condition (${labels.join(", ")})`, "How fast you moved your finger", "Which phone you used"], answer: 0, why: "Sample answer: the condition is the only thing that was changed on purpose." };
  const dv: DesignQ = { q: "Sample question. What was measured?", options: ["Your score in each condition", "The colour of the screen", "Your age"], answer: 0, why: "Sample answer: your score in each condition is what was recorded." };
  const controls: Control[] = [
    { text: "The same instructions for every trial", ok: true, why: "Sample answer: instructions did not change." },
    { text: "Trials mixed in an order you could not predict", ok: true, why: "Sample answer: so practice and tiredness fell on every condition." },
    { text: "A different room for each condition", ok: false, why: "Sample answer: that was not done, and it would add a difference." },
  ];
  const needs = [
    { label: "names the conditions", words: d.conditions.map((c) => c.label.toLowerCase()).concat(d.conditions.map((c) => c.id)) },
    { label: "says which way the difference goes", words: ["higher", "lower", "faster", "slower", "more", "less", "bigger", "smaller", "longer", "shorter"] },
  ];
  return { design, iv, dv, controls, needs, model: "Sample model hypothesis: scores will differ between the conditions, in the direction the background predicts.", nullModel: "Sample null hypothesis: scores will not differ between the conditions." };
}

const RUBRIC: PracticalSpec["report"]["rubric"] = [
  { id: "sections", group: "Structure", label: "All four sections are written" },
  { id: "aim", group: "Structure", label: "The aim names what was changed and what was measured" },
  { id: "method", group: "Structure", label: "The method gives the design, the trials and a control" },
  { id: "values", group: "Numbers", label: "The results give your numbers correctly" },
  { id: "stat", group: "Numbers", label: "The results name the statistic" },
  { id: "conclusion", group: "Conclusion", label: "The discussion says if the hypothesis was supported, and that fits your own data" },
  { id: "limit", group: "Conclusion", label: "The discussion gives a limitation" },
];
const SECTIONS: PracticalSpec["report"]["sections"] = [
  { id: "aim", title: "Aim", minWords: 8 },
  { id: "method", title: "Method", minWords: 25 },
  { id: "results", title: "Results", minWords: 15 },
  { id: "discussion", title: "Discussion", minWords: 25 },
];
const REPORT_LIMITS = "This check looks for the parts of a report and for your own numbers. It cannot judge how well you explain or argue. Show the report to your teacher for that.";
const words = (t: string) => (t.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'.-]*/gu) ?? []).length;
const has = (t: string, ws: string[]) => ws.some((w) => t.toLowerCase().includes(w));

function specFor(id: PId, seed: number): PracticalSpec {
  const d = DEFS[id];
  const g = designFor(id);
  const versions = d.variants?.map((v) => v.id) ?? ["default"];
  return {
    id,
    title: TITLES[id],
    kind: d.kind,
    conditions: d.conditions,
    variants: d.variants,
    pads: d.pads,
    cutoffs: d.cutoffs,
    flashMs: d.flashMs,
    intro: d.intro,
    plans: Object.fromEntries(versions.map((v, i) => [v, { seed: seed + i, plan: d.plan(seed + i, v === "default" ? null : v) }])),
    timing: { listLen: LIST_LEN, delayMs: 4000, wordMs: 800, wordGapMs: 250, mlMin: 60, mlMax: 260 },
    stages: ["Participant", "Experimenter", "Your data", "Class data", "Statistics", "Lab report"].map((label, i) => ({ id: String(i), label })),
    design: {
      design: { q: g.design.q, options: g.design.options },
      iv: { q: g.iv.q, options: g.iv.options, title: "Independent variable" },
      dv: { q: g.dv.q, options: g.dv.options },
      controls: { q: "Sample question. Which of these were kept the same or balanced? Pick every one that applies.", options: g.controls.map((c) => c.text) },
    },
    classSpec: { label: d.label, unit: d.unit, dp: d.dp, meaning: d.meaning },
    report: {
      guide: { aim: "Say what was changed and what was measured.", method: "Give the design, the number of trials and one control.", results: "Give your own numbers and name the statistic.", discussion: "Say whether the hypothesis was supported, and one limitation." },
      basis: "Sample report check. It looks for parts and numbers only.",
      sections: SECTIONS,
      rubric: RUBRIC,
      limits: REPORT_LIMITS,
    },
  };
}

/* ------------------------------------------------------------------ */
/* The summary of a run, from its trials                               */
/* ------------------------------------------------------------------ */

function summarise(id: PId, mode: RunMode, variant: string | null, rows: readonly TrialRow[]): RunSummary {
  const d = DEFS[id];
  const scored = rows.filter((r) => !r.p);
  const conditions = d.conditions.map((c) => {
    const mine = scored.filter((r) => r.c === c.id);
    if (d.kind === "choice") {
      const good = mine.filter((r) => r.ok !== false && !r.miss && typeof r.rt === "number");
      const cut = d.cutoffs!;
      const kept = good.filter((r) => r.rt! >= cut.fastMs && (mode === "untimed" || r.rt! <= cut.slowMs));
      const rts = kept.map((r) => r.rt!);
      return { id: c.id, label: c.label, n: mine.length, kept: kept.length, errors: mine.length - good.length, tooFast: good.filter((r) => r.rt! < cut.fastMs).length, tooSlow: good.filter((r) => mode !== "untimed" && r.rt! > cut.slowMs).length, mean: Math.round(mean(rts)), sd: Math.round(sdOf(rts)) };
    }
    if (d.kind === "detect") {
      const right = mine.filter((r) => r.ok).length;
      return { id: c.id, label: c.label, n: mine.length, kept: mine.length, errors: mine.length - right, tooFast: 0, tooSlow: 0, mean: mine.length ? Math.round((right / mine.length) * 100) : 0, sd: 0 };
    }
    const vs = mine.filter((r) => typeof r.v === "number").map((r) => r.v!);
    return { id: c.id, label: c.label, n: mine.length, kept: vs.length, errors: 0, tooFast: 0, tooSlow: 0, mean: round(mean(vs), 1), sd: round(sdOf(vs), 1) };
  });
  const need = d.kind === "choice" ? 3 : d.kind === "detect" ? 4 : d.kind === "recall" ? 1 : 2;
  const usable = conditions.every((c) => c.kept >= need);
  const first = conditions[0]!.mean;
  const last = conditions[conditions.length - 1]!.mean;
  // The headline difference: the second condition minus the first (Müller-Lyer reads descending minus ascending, recall reads first minus second).
  const effect = d.kind === "recall" ? first - last : d.kind === "detect" ? first - last : last - first;
  return {
    mode,
    variant: variant ?? undefined,
    conditions,
    measures: { ...Object.fromEntries(conditions.map((c) => [c.id, c.mean])), effect: round(effect, d.dp) },
    diff: usable ? round(effect, d.dp) : null,
    usable,
  };
}

/* ------------------------------------------------------------------ */
/* What is kept for one practical                                      */
/* ------------------------------------------------------------------ */

type Mark = { done: boolean; shown: boolean; hints: number; missed?: boolean };
type Kept = {
  runId: string;
  summary: RunSummary;
  stage: number;
  design: Partial<Record<DesignPart, boolean>>;
  walk: Record<string, Mark>;
  stats: { right: number; total: number; hints: number } | null;
  report: { met: number; total: number } | null;
  /** The text of the report, for "values" checks. */
};

let kept: Record<string, Kept> = {};
let seedUp = 0;
export function resetPracticalMock() {
  kept = {};
  seedUp = 0;
}

/** Records the Lab list keeps, shared with ./index. */
export type RecordIO = { bump: (key: string, result: Record<string, number>) => LabRecord; get: (key: string) => LabRecord | undefined; set: (key: string, r: LabRecord) => void };

function recordLite(id: string, io: RecordIO, k: Kept | undefined) {
  const r = io.get(id);
  return r ? { runs: r.runs, check: r.check, reflected: r.reflected, stage: k?.stage ?? r.stage } : null;
}

/* ------------------------------------------------------------------ */
/* The run as the phone sees it                                        */
/* ------------------------------------------------------------------ */

const showAnswer = (v: number, dp: number, unit: string) => `${v.toFixed(dp)}${unit}`;

function steps(id: PId, k: Kept): { defs: { id: string; kind: "number" | "choice"; prompt: string; options: string[] | null; dp: number; unit: string | null; answer: number; hints: string[]; working: string }[] } {
  const d = DEFS[id];
  const diff = k.summary.diff ?? 0;
  const med = d.classMean;
  return {
    defs: [
      { id: "diff", kind: "number", prompt: `Sample step 1. Work out your headline difference: ${d.label.toLowerCase()}.`, options: null, dp: d.dp, unit: d.unit, answer: diff, hints: ["Look at the two condition means in your data table.", "Take one mean from the other, in the order the label says."], working: `Sample working: ${d.label.toLowerCase()} = ${showAnswer(diff, d.dp, d.unit)}.` },
      { id: "read", kind: "choice", prompt: `Sample step 2. The sample class middle is ${showAnswer(med, d.dp, d.unit)}. Is your difference above it?`, options: ["Yes, above the class middle", "No, at or below the class middle"], dp: 0, unit: null, answer: diff > med ? 0 : 1, hints: ["Compare your difference with the class middle number.", "Above means a bigger number."], working: `Sample working: ${showAnswer(diff, d.dp, d.unit)} against ${showAnswer(med, d.dp, d.unit)}.` },
    ],
  };
}

function stepsOut(id: PId, k: Kept): StepOut[] {
  return steps(id, k).defs.map((s) => {
    const m = k.walk[s.id] ?? { done: false, shown: false, hints: 0 };
    return {
      id: s.id,
      kind: s.kind,
      prompt: s.prompt,
      options: s.options,
      dp: s.dp,
      unit: s.unit,
      hintCount: s.hints.length,
      hints: s.hints.slice(0, m.hints),
      done: m.done,
      shown: m.shown,
      missed: m.missed === true,
      answer: m.done ? (s.kind === "number" ? showAnswer(s.answer, s.dp, s.unit ?? "") : s.options![s.answer]!) : null,
      working: m.done ? s.working : null,
    };
  });
}

function revealFor(id: PId, part: DesignPart, right: boolean): DesignReveal {
  const g = designFor(id);
  if (part === "controls") return { part, right, options: g.controls.map((o) => ({ ok: o.ok, why: o.why })) };
  if (part === "hypothesis") return { part, right, missing: [], model: g.model, nullModel: g.nullModel };
  return { part, right, answer: g[part].answer, why: g[part].why };
}

function tablesFor(s: RunSummary, id: PId): Table[] {
  const d = DEFS[id];
  return [{ caption: "Your numbers by condition (sample run)", head: ["Condition", "Trials", "Kept", "Mean", "SD"], rows: s.conditions.map((c) => [c.label, c.n, c.kept, c.mean, c.sd]), note: d.kind === "detect" ? "Mean is the percent correct." : undefined }];
}

function runOut(id: PId, k: Kept): RunOut {
  const d = DEFS[id];
  const s = k.summary;
  const designDone: RunOut["designDone"] = {};
  for (const p of PARTS) if (typeof k.design[p] === "boolean") designDone[p] = revealFor(id, p, k.design[p]!);
  const first = s.conditions[0]!;
  const last = s.conditions[s.conditions.length - 1]!;
  return {
    runId: k.runId,
    mode: s.mode,
    variant: s.variant ?? null,
    summary: s,
    stage: k.stage,
    design: PARTS.every((p) => p in k.design) ? { right: PARTS.filter((p) => k.design[p]).length, total: PARTS.length } : null,
    designDone,
    data: {
      tables: tablesFor(s, id),
      chart: { kind: "bars", label: "Mean by condition", unit: d.kind === "detect" ? "%" : d.unit.trim() ? ` ${d.unit.trim()}` : "", items: s.conditions.map((c, i) => ({ label: c.label, value: c.mean, highlight: i === s.conditions.length - 1 })) },
      exclusions: s.usable ? ["Practice trials are left out.", ...(d.kind === "choice" ? ["Wrong answers and very fast or very slow presses are left out of the means."] : [])] : ["Practice trials are left out.", "Too few clean trials to go on. Run it again."],
      reading: s.usable ? `${first.label}: ${first.mean}. ${last.label}: ${last.mean}. Headline difference: ${showAnswer(s.diff ?? 0, d.dp, d.unit)}.` : "Not enough clean trials in this run to work out a difference.",
    },
    stats: { test: "Sample statistics walk", why: "Two short steps on your own numbers. This is sample content for screenshots.", dataNote: s.mode === "sample" ? "This run uses sample data." : "This run uses your own numbers.", tables: [], steps: stepsOut(id, k), score: k.stats },
    numbers: [
      { label: first.label, value: first.mean, dp: d.dp },
      { label: last.label, value: last.mean, dp: d.dp },
      ...(s.diff !== null ? [{ label: "Headline difference", value: s.diff, dp: d.dp }] : []),
    ],
    report: k.report,
  };
}

function classFor(id: PId, k: Kept | undefined): ClassOut {
  const d = DEFS[id];
  const m = d.classMean;
  const sd = d.classSd;
  const diff = k?.summary.diff;
  const band = diff === null || diff === undefined ? null : diff > m + sd / 2 ? "above" : diff < m - sd / 2 ? "below" : "middle";
  return {
    v: 1,
    view: { source: "sample", totals: { n: 24, mean: m, sd, p25: round(m - 0.67 * sd, d.dp + 1), median: m, p75: round(m + 0.67 * sd, d.dp + 1), shareAbove: 0.5 } },
    place: band ? { band, text: band === "above" ? "Your difference is above the middle of this sample class." : band === "below" ? "Your difference is below the middle of this sample class." : "Your difference is near the middle of this sample class.", counted: k?.summary.mode === "timed" } : null,
    min: 10,
  };
}

/* ------------------------------------------------------------------ */
/* Routes                                                              */
/* ------------------------------------------------------------------ */

const bad = (m: string) => fail(400, "bad_request", m);
const conflict = (m: string) => fail(409, "conflict", m);

/** Answers /lab/:id/practical and what is under it, or null when the path is not one of these. */
export function practicalRoute(method: string, seg: string[], body: unknown, io: RecordIO): RawResponse | null {
  if (seg[0] !== "lab" || seg[2] !== "practical") return null;
  const id = seg[1] as PId;
  if (!PRACTICAL_IDS.includes(id)) return fail(404, "not_found", "Not found.");
  const b = (body ?? {}) as Record<string, unknown>;
  const k = kept[id];
  const view = (): PracticalView => ({ v: 1, id, spec: specFor(id, 1000 + ++seedUp * 7), record: recordLite(id, io, k), run: k ? runOut(id, k) : null });
  const sub = seg[3];
  if (method === "GET" && !sub) return ok(view());
  if (method === "GET" && sub === "class") return ok(classFor(id, k));
  if (method !== "POST") return fail(404, "not_found", "Not found.");

  const d = DEFS[id];
  const keep = (next: Kept) => {
    kept[id] = next;
    const rec = io.get(id);
    if (rec) io.set(id, { ...rec, stage: next.stage });
  };
  const write = (next: Kept, withRecord = false) => {
    keep(next);
    return ok({ v: 1, run: runOut(id, next), ...(withRecord ? { record: recordLite(id, io, next) } : {}) });
  };

  if (sub === "run") {
    const raw = (b.run ?? {}) as { id?: string; mode?: RunMode; variant?: string | null; trials?: TrialRow[] };
    const mode = raw.mode === "untimed" || raw.mode === "sample" ? raw.mode : "timed";
    if (typeof raw.id !== "string" || !raw.id) return bad("That run could not be read.");
    if (k?.runId === raw.id) return ok({ v: 1, run: runOut(id, k), record: recordLite(id, io, k) });
    const rows = mode === "sample" ? d.sample(5 + seedUp) : Array.isArray(raw.trials) ? raw.trials : [];
    const summary = summarise(id, mode, raw.variant ?? null, rows);
    io.bump(id, { effect: summary.diff ?? 0 });
    return write({ runId: raw.id, summary, stage: 1, design: {}, walk: {}, stats: null, report: null }, true);
  }
  if (!k) return conflict("Do the task first.");

  if (sub === "design") {
    const g = designFor(id);
    const part = b.part as DesignPart;
    let reveal: DesignReveal;
    if (part === "design" || part === "iv" || part === "dv") {
      const pick = Number(b.pick);
      if (!Number.isInteger(pick) || pick < 0 || pick >= g[part].options.length) return bad("Pick one of the answers.");
      reveal = { part, right: pick === g[part].answer, answer: g[part].answer, why: g[part].why };
    } else if (part === "controls") {
      const picks = [...new Set(((b.picks as unknown[]) ?? []).map(Number))];
      if (!picks.length || picks.some((i) => !Number.isInteger(i) || i < 0 || i >= g.controls.length)) return bad("Pick at least one.");
      const okIdx = g.controls.map((c, i) => (c.ok ? i : -1)).filter((i) => i >= 0);
      reveal = { part, right: picks.length === okIdx.length && okIdx.every((i) => picks.includes(i)), options: g.controls.map((c) => ({ ok: c.ok, why: c.why })) };
    } else if (part === "hypothesis") {
      const text = String(b.text ?? "");
      if (text.trim().length < 12) return bad("Write a little more.");
      const missing = g.needs.filter((n) => !has(text, n.words)).map((n) => n.label);
      reveal = { part, right: missing.length === 0, missing, model: g.model, nullModel: g.nullModel };
    } else return bad("That part is not known.");
    // The first answer is the one that counts.
    if (part in k.design) return ok({ v: 1, reveal: { ...reveal, right: k.design[part]! } as DesignReveal, run: runOut(id, k) });
    const design = { ...k.design, [part]: reveal.right };
    const all = PARTS.every((p) => p in design);
    const next = { ...k, design, stage: all ? Math.max(k.stage, 2) : k.stage };
    keep(next);
    return ok({ v: 1, reveal, run: runOut(id, next) });
  }

  if (sub === "stage") {
    const stage = Number(b.stage);
    if (stage !== 3 && stage !== 4) return bad("That stage is not known.");
    if (k.stage < stage - 1) return conflict("Finish the stage before this one first.");
    if (stage === 4 && !k.summary.usable) return conflict("This run has too few clean trials. Run it again first.");
    return write({ ...k, stage: Math.max(k.stage, stage) }, true);
  }

  if (sub === "step") {
    if (k.stage < 4 || !k.summary.usable) return conflict("Look at the class data first.");
    const defs = steps(id, k).defs;
    const at = defs.findIndex((s) => !k.walk[s.id]?.done);
    const step = defs[at];
    if (!step) return conflict("Every step is done.");
    if (step.id !== b.step) return conflict("Work through the steps in order.");
    const mark: Mark = { ...(k.walk[step.id] ?? { done: false, shown: false, hints: 0 }) };
    let result: "right" | "wrong" | "sign" | "unreadable" | null = null;
    if (b.hint === true) {
      if (mark.hints < step.hints.length) mark.hints += 1;
      mark.shown = mark.shown || mark.hints >= step.hints.length;
    } else if (step.kind === "choice") {
      if (typeof b.answer !== "number" || b.answer < 0 || b.answer >= step.options!.length) return bad("Pick one of the answers.");
      result = b.answer === step.answer ? "right" : "wrong";
      if (result === "right") mark.done = true;
      else mark.missed = true;
    } else {
      if (typeof b.answer !== "string") return bad("Type a number.");
      const n = Number.parseFloat(b.answer);
      const tol = 0.5 * 10 ** -step.dp;
      result = Number.isNaN(n) ? "unreadable" : Math.abs(n - step.answer) <= tol ? "right" : step.answer !== 0 && Math.abs(n + step.answer) <= tol ? "sign" : "wrong";
      if (result === "right") mark.done = true;
    }
    const walk = { ...k.walk, [step.id]: mark };
    const finished = defs.every((s) => walk[s.id]?.done);
    const next: Kept = { ...k, walk, ...(finished ? { stage: Math.max(k.stage, 5), stats: { right: defs.filter((s) => !walk[s.id]?.missed && walk[s.id]!.hints === 0).length, total: defs.length, hints: defs.reduce((n, s) => n + (walk[s.id]?.hints ?? 0), 0) } } : {}) };
    keep(next);
    return ok({ v: 1, result, run: runOut(id, next) });
  }

  if (sub === "report") {
    if (k.stage < 5) return conflict("Work through the statistics first.");
    const t = (b.text ?? {}) as Partial<ReportText>;
    const text: ReportText = { aim: String(t.aim ?? ""), method: String(t.method ?? ""), results: String(t.results ?? ""), discussion: String(t.discussion ?? "") };
    const short = SECTIONS.filter((s) => words(text[s.id]) < s.minWords);
    const nums = [k.summary.diff, ...k.summary.conditions.map((c) => c.mean)].filter((v): v is number => v !== null).map((v) => String(round(v, d.dp)));
    const met: Record<string, [boolean, string]> = {
      sections: [short.length === 0, short.length ? `Too short: ${short.map((s) => `${s.title} (${words(text[s.id])} words, write ${s.minWords} or more)`).join(", ")}.` : "All four sections are there."],
      aim: [has(text.aim, d.conditions.map((c) => c.label.toLowerCase())) || words(text.aim) >= 8, "The aim should say what was changed and what was measured."],
      method: [has(text.method, ["repeated", "trials", "control"]), "Say the design, the trials and one control."],
      values: [nums.some((n) => text.results.includes(n)), "Give at least one of your own numbers."],
      stat: [has(text.results, ["mean", "difference", "average"]), "Name the statistic you used."],
      conclusion: [has(text.discussion, ["supported", "not supported", "hypothesis"]), "Say whether the hypothesis was supported."],
      limit: [has(text.discussion, ["limit", "small", "only", "sample"]), "Give one limitation."],
    };
    const items: ReportGrade["items"] = RUBRIC.map((r) => ({ ...r, met: met[r.id]![0], feedback: met[r.id]![0] ? "This part is there." : met[r.id]![1] }));
    const grade: ReportGrade = { items, met: items.filter((i) => i.met).length, total: items.length };
    const next = { ...k, stage: 6, report: { met: grade.met, total: grade.total } };
    keep(next);
    const rec = io.get(id);
    if (rec && grade.met > 0) io.set(id, { ...rec, reflected: true });
    return ok({ v: 1, grade, run: runOut(id, next), record: recordLite(id, io, next) });
  }
  return fail(404, "not_found", "Not found.");
}

/** Pads and plans for tests: the practical's spec as GET /lab/:id/practical sends it. */
export const sampleSpec = (id: PId): PracticalSpec => specFor(id, 1);
