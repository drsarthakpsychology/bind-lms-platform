/**
 * Practical 1: Stroop. Two versions: ink colours, and a shape version that
 * needs no colour vision (a shape with a shape name written inside it).
 * 6 practice trials, then 40 scored: 20 where word and ink (or shape) match
 * and 20 where they clash.
 */
import type { Pad, Planned, Practical, RunMode, RunSummary, ShapeId, TrialRow } from "../practical";
import { balancedOrder, between, conditionStats, enoughKept, pick, seeded } from "../trials";
import { gaussian, pairedNumbers, pairedPlan, type PairedOpts } from "./shared";

export const STROOP_INKS = [
  { id: "red", css: "#c62828" },
  { id: "blue", css: "#1565c0" },
  { id: "green", css: "#2e7d32" },
  { id: "purple", css: "#6a1b9a" },
] as const;
export const STROOP_SHAPES: ShapeId[] = ["circle", "square", "triangle", "star"];

const PRACTICE = 6;
const PER_CONDITION = 20;
/** A gap smaller than this between the two means is too small to call either way in one run. */
export const STROOP_MARGIN_MS = 20;
const CUT = { fastMs: 200, slowMs: 3000, timeoutMs: 4000 };
const CONDITIONS = [
  { id: "match", label: "Match" },
  { id: "clash", label: "Clash" },
];

const PADS: Record<string, Pad> = {
  ...Object.fromEntries(STROOP_INKS.map((c, i) => [c.id, { id: c.id, label: c.id, key: String(i + 1), swatch: c.css }])),
  ...Object.fromEntries(STROOP_SHAPES.map((s, i) => [s, { id: s, label: s, key: String(i + 1), shape: s }])),
};

function plan(seed: number, variant = "colour"): Planned[] {
  const rand = seeded(seed);
  const shape = variant === "shape";
  const names: string[] = shape ? STROOP_SHAPES : STROOP_INKS.map((c) => c.id);
  const one = (match: boolean, practice: boolean): Planned => {
    const real = pick(names, rand);
    const text = match ? real : pick(names.filter((n) => n !== real), rand);
    return {
      c: match ? "match" : "clash",
      b: 0,
      p: practice,
      stim: shape ? { t: "shape", text, shape: real as ShapeId } : { t: "word", text, ink: STROOP_INKS.find((c) => c.id === real)!.css, inkName: real },
      answer: real,
      pads: names,
      fore: between(450, 750, rand),
    };
  };
  const practice = Array.from({ length: PRACTICE }, (_, i) => one(i % 2 === 0, true));
  const scored = [...Array.from({ length: PER_CONDITION }, () => one(true, false)), ...Array.from({ length: PER_CONDITION }, () => one(false, false))];
  return [...practice, ...balancedOrder(scored, (t) => t.c, rand, 3)];
}

function summarise(rows: readonly TrialRow[], mode: RunMode, variant?: string): RunSummary {
  // Untimed runs have no slow limit: the student was told to take their time.
  const cut = mode === "untimed" ? { ...CUT, slowMs: Number.MAX_SAFE_INTEGER } : CUT;
  const conditions = conditionStats(rows, CONDITIONS, cut);
  const [match, clash] = conditions;
  const usable = enoughKept(match) && enoughKept(clash);
  const effect = clash.mean - match.mean;
  return {
    mode,
    variant,
    conditions,
    measures: { congruent: match.mean, incongruent: clash.mean, effect, errors: clash.errors, errorsMatch: match.errors },
    diff: usable ? effect : null,
    usable,
  };
}

function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  const rows: TrialRow[] = [];
  for (let i = 0; i < PER_CONDITION * 2; i++) {
    const clash = i % 2 === 1;
    const rt = Math.round((clash ? 735 : 650) + gaussian(rand) * 80 + (rand() < 0.04 ? 500 : 0));
    rows.push({ c: clash ? "clash" : "match", b: 0, rt: Math.max(250, rt), ok: rand() > (clash ? 0.1 : 0.03) });
  }
  return rows;
}

/** Sample participants for the lab group: [match mean, clash mean] in ms. Made up for practice. */
const GROUP: [number, number][] = [
  [612, 704],
  [655, 731],
  [580, 702],
  [701, 748],
  [634, 689],
  [642, 630],
  [668, 739],
];

function paired(s: RunSummary): PairedOpts {
  return {
    first: "Match",
    second: "Clash",
    unit: " ms",
    own: s.usable ? { first: s.measures.congruent, second: s.measures.incongruent } : null,
    group: GROUP,
    positiveMeans: "slower on clash trials",
    ifReliable: "In this practice group, people were slower on clash trials.",
    ifNot: "That does not show there is no effect, only that a group this small may be too few to see it clearly.",
  };
}

export const STROOP: Practical = {
  id: "stroop",
  kind: "choice",
  conditions: CONDITIONS,
  variants: [
    { id: "colour", label: "Colours", note: "Press the ink colour of a colour word." },
    { id: "shape", label: "Shapes", note: "No colour needed. Press the shape, not the word inside it." },
  ],
  pads: PADS,
  cutoffs: CUT,
  intro: {
    task: ["A word appears. Press the button for its ink colour (or its shape), not for what the word says.", "Be as fast as you can without making mistakes.", "Keep your fingers over the buttons. On a keyboard use the keys 1, 2, 3 and 4."],
    size: "6 practice trials, then 40 that count. About 3 minutes.",
    untimed: "No time limit and no rush. Each word stays until you answer.",
  },
  plan,
  summarise,
  sampleRows,
  headline: (s) => ({ congruent: s.measures.congruent, incongruent: s.measures.incongruent, effect: s.measures.effect, errors: s.measures.errors }),
  design: {
    design: {
      q: "You did both kinds of trial yourself. What is this design called?",
      options: ["Repeated measures (within participants)", "Independent groups (between participants)", "A correlational study", "A case study"],
      answer: 0,
      why: "The same person gives a score in every condition, so each person is their own comparison.",
    },
    iv: {
      q: "What did the experimenter change on purpose (the independent variable)?",
      options: ["How fast you answered", "Whether the word matched the ink (or shape) or clashed with it", "How many mistakes you made", "Which finger you used"],
      answer: 1,
      why: "Match or clash is the only thing the experiment changed from trial to trial.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["The colour of the ink", "The length of the word", "Reaction time on correct trials, in milliseconds", "How well you can read"],
      answer: 2,
      why: "The time from the word appearing to your press. Errors were counted too, as a second measure.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "The same number of match and clash trials", ok: true, why: "20 of each." },
        { text: "Match and clash trials mixed in a random order", ok: true, why: "So you could not predict the next trial, and practice or tiredness fell on both kinds equally." },
        { text: "Practice trials before the scored trials", ok: true, why: "So the first clumsy answers were not counted." },
        { text: "The same buttons in the same places on every trial", ok: true, why: "The answer buttons never moved." },
        { text: "The lighting in your room and the device you used", ok: false, why: "Nobody controlled these. They are limitations, and a reason raw times are not compared between students." },
        { text: "How much sleep you had last night", ok: false, why: "Not controlled. In a within-participant design it affects both conditions about equally, which is one reason the design is used." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "the two conditions", words: ["clash*", "mismatch*", "match*", "incongruent", "congruent", "disagree*", "differ*", "conflict*"] },
        { label: "what is measured", words: ["reaction time*", "time*", "slower", "faster", "longer", "speed", "rt", "ms", "millisecond*", "error*", "mistake*"] },
        { label: "a direction", words: ["slower", "faster", "longer", "shorter", "more", "less", "higher", "lower", "greater", "increase*", "decrease*"] },
      ],
      model: "Reaction time will be longer on clash trials than on match trials.",
      nullModel: "There will be no difference in reaction time between clash and match trials.",
    },
  },
  data: (s) => {
    const [match, clash] = s.conditions;
    const left = s.conditions.reduce((a, c) => a + c.errors + c.tooFast + c.tooSlow, 0);
    return {
      tables: [
        {
          caption: "Your trials",
          head: ["Condition", "Trials", "Kept", "Mean (ms)", "SD (ms)", "Errors"],
          rows: s.conditions.map((c) => [c.label, c.n, c.kept, c.kept ? c.mean : "none", c.kept > 1 ? c.sd : "none", c.errors]),
        },
      ],
      chart: s.usable ? { kind: "bars", label: "Mean reaction time", unit: " ms", items: [{ label: "Match", value: match.mean }, { label: "Clash", value: clash.mean, highlight: true }] } : null,
      exclusions: [
        "Practice trials are never counted.",
        `Wrong answers are left out of the means (${match.errors + clash.errors} here) and counted as errors instead.`,
        s.mode === "untimed" ? `Answers faster than ${CUT.fastMs} ms are left out as guesses. This run was untimed, so there is no slow limit.` : `Answers faster than ${CUT.fastMs} ms are guesses and answers slower than ${CUT.slowMs / 1000} seconds are lapses. Both are left out (${match.tooFast + clash.tooFast + match.tooSlow + clash.tooSlow} here).`,
        left === 0 ? "Nothing was left out of this run." : `In all, ${left} of ${match.n + clash.n} scored trials were left out of the means.`,
      ],
      reading: !s.usable
        ? "Too few clean trials to trust these means. Run it again when you can give it three quiet minutes."
        : s.measures.effect > 0
          ? `You were ${s.measures.effect} ms slower on clash trials than on match trials.`
          : `You were not slower on clash trials (the gap was ${s.measures.effect} ms).`,
    };
  },
  classSpec: {
    label: "Clash minus match",
    unit: " ms",
    dp: 0,
    meaning: "Above zero means slower on clash trials.",
    sample: [92, 71, 122, 47, 55, -12, 71, 104, 88, 63, 131, 40, 79, 96, 18, 110, 67, 84, 52, 143, 75, 31, 99, 60],
  },
  stats: (s) => pairedPlan(paired(s)),
  report: {
    guide: {
      aim: "One or two sentences. What was changed, what was measured, and what you expected.",
      method: "Who took part, the design, the two conditions, how many trials, and what was kept the same.",
      results: "Your mean reaction time in each condition, the difference, and the t test from the lab group with its df.",
      discussion: "Did your own means support the hypothesis? What explains it? Give one limitation of this run.",
    },
    ivWords: ["clash*", "match*", "mismatch*", "congruent", "incongruent", "word", "ink", "colour*", "color*", "shape*", "interference"],
    dvWords: ["reaction time*", "time*", "speed", "rt", "slower", "faster", "millisecond*", "ms", "error*"],
    methodWords: [
      { label: "the design", words: ["repeated measures", "within*", "same participant*", "both conditions", "each participant", "every condition"] },
      { label: "the number of trials", words: ["trial*"] },
      { label: "a control", words: ["random*", "mixed", "practice", "balanced", "equal number*", "same number", "counterbalanc*", "same button*", "controlled"] },
    ],
    numbers: (s) => {
      const t = pairedNumbers(paired(s));
      return [
        ...(s.usable ? [{ label: "Mean for match", value: s.measures.congruent, dp: 0 }, { label: "Mean for clash", value: s.measures.incongruent, dp: 0 }] : []),
        { label: "t", value: t.t, dp: 2 },
        { label: "df", value: t.df, dp: 0 },
      ];
    },
    statWords: ["t", "t test", "t-test", "paired"],
    // The student's own difference, never the made-up lab group.
    supported: (s) => s.usable && s.measures.effect >= STROOP_MARGIN_MS,
    basis: `Counted as supported when your own clash mean is ${STROOP_MARGIN_MS} ms or more above your match mean. The lab group t is not used for this, because that group is made up.`,
  },
};
