/**
 * Practical 2: simple and choice reaction time (Hick's law). Three blocks:
 * one lamp, two lamps, four lamps. Each block has 3 practice trials and 12
 * scored. The block order is shuffled for each run. Information in bits is
 * log2 of the number of equally likely choices: 0, 1 and 2.
 */
import type { Pad, Planned, Practical, RunMode, RunSummary, TrialRow } from "../practical";
import { fmt, slope, type Work } from "../stats";
import { between, conditionStats, enoughKept, seeded, shuffled } from "../trials";
import { gaussian, numStep } from "./shared";

const CHOICES = [1, 2, 4] as const;
const BITS = [0, 1, 2];
const PRACTICE = 3;
/** A slope flatter than this could easily be chance in one run of 12 trials a block. */
export const REACTION_MARGIN = 20;
const PER_BLOCK = 12;
const CUT = { fastMs: 100, slowMs: 1500, timeoutMs: 2500 };
const CONDITIONS = [
  { id: "c1", label: "1 choice" },
  { id: "c2", label: "2 choices" },
  { id: "c4", label: "4 choices" },
];
const KEYS: Record<number, string[]> = { 1: [" "], 2: ["f", "j"], 4: ["d", "f", "j", "k"] };

/** Pad ids are "<choices>-<position>", e.g. "4-2" is the third lamp of four. */
const PADS: Record<string, Pad> = Object.fromEntries(
  CHOICES.flatMap((n) => Array.from({ length: n }, (_, i) => [`${n}-${i}`, { id: `${n}-${i}`, label: n === 1 ? "Lamp" : `Lamp ${i + 1}`, key: KEYS[n][i] }] as const)),
);

function plan(seed: number): Planned[] {
  const rand = seeded(seed);
  const out: Planned[] = [];
  shuffled(CHOICES, rand).forEach((n, b) => {
    const pads = Array.from({ length: n }, (_, i) => `${n}-${i}`);
    // Each lamp lights equally often in the scored trials, in a shuffled order.
    const scored = shuffled(Array.from({ length: PER_BLOCK }, (_, i) => i % n), rand);
    const practice = Array.from({ length: PRACTICE }, () => between(0, n - 1, rand));
    [...practice.map((lit) => ({ lit, p: true })), ...scored.map((lit) => ({ lit, p: false }))].forEach(({ lit, p }) =>
      // The wait varies so the lamp cannot be anticipated.
      out.push({ c: `c${n}`, b, p, stim: { t: "lamp", lit, of: n }, answer: `${n}-${lit}`, pads, fore: between(700, 1600, rand) }),
    );
  });
  return out;
}

function line(s: RunSummary) {
  return slope(BITS, [s.measures.rt1, s.measures.rt2, s.measures.rt4], 2);
}

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const cut = mode === "untimed" ? { ...CUT, slowMs: Number.MAX_SAFE_INTEGER } : CUT;
  const conditions = conditionStats(rows, CONDITIONS, cut);
  const usable = conditions.every((c) => enoughKept(c));
  const [a, b, c] = conditions.map((x) => x.mean);
  const l = slope(BITS, [a, b, c], 2).value;
  return {
    mode,
    conditions,
    measures: { rt1: a, rt2: b, rt4: c, slope: l.slope, intercept: l.intercept, errors: conditions.reduce((n, x) => n + x.errors, 0) },
    diff: usable ? l.slope : null,
    usable,
  };
}

function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  const rows: TrialRow[] = [];
  CHOICES.forEach((n, b) => {
    for (let i = 0; i < PER_BLOCK; i++) rows.push({ c: `c${n}`, b, rt: Math.max(160, Math.round(290 + 95 * Math.log2(n) + gaussian(rand) * 40)), ok: n === 1 || rand() > 0.05 });
  });
  return rows;
}

export const REACTION: Practical = {
  id: "reaction-time",
  kind: "choice",
  conditions: CONDITIONS,
  pads: PADS,
  cutoffs: CUT,
  intro: {
    task: ["Lamps sit in a row. When one lights up, press it as fast as you can.", "There are three blocks: one lamp, two lamps and four lamps, in a shuffled order.", "Wait for the light. Pressing early does not count. On a keyboard: Space for one lamp, F and J for two, D F J K for four."],
    size: "Three blocks. Each has 3 practice trials, then 12 that count. About 3 minutes.",
    untimed: "No rush. Each lamp stays lit until you press it, and slow answers are kept.",
  },
  plan,
  summarise,
  sampleRows,
  headline: (s) => ({ rt1: s.measures.rt1, rt2: s.measures.rt2, rt4: s.measures.rt4, slope: Math.round(s.measures.slope) }),
  design: {
    design: {
      q: "You did all three blocks yourself. What is this design called?",
      options: ["Independent groups (between participants)", "Repeated measures (within participants)", "A survey", "Naturalistic observation"],
      answer: 1,
      why: "One person, every condition. Your own speed is the baseline for each comparison.",
    },
    iv: {
      q: "What did the experimenter change on purpose (the independent variable)?",
      options: ["The number of possible lamps: 1, 2 or 4", "How bright the lamp was", "How long you waited for the light", "Your reaction time"],
      answer: 0,
      why: "Only the number of choices was changed on purpose. The wait also varied, but at random and equally in every block, so it is a control, not the thing being tested.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["The number of lamps", "The order of the blocks", "Reaction time on correct presses, in milliseconds", "Which lamp lit up"],
      answer: 2,
      why: "Time from the lamp lighting to your press, on trials where you pressed the right lamp.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "The wait before the light varied at random, the same way in every block", ok: true, why: "So you could not time your press to a rhythm." },
        { text: "Each lamp lit up equally often within a block", ok: true, why: "Every choice was equally likely, which is what makes 2 lamps one bit and 4 lamps two bits." },
        { text: "The order of the three blocks was shuffled", ok: true, why: "So practice and tiredness do not always help or hurt the same condition." },
        { text: "The same number of scored trials in each block", ok: true, why: "12 in each." },
        { text: "How far your finger had to travel to each lamp", ok: false, why: "Not controlled. With four lamps some are further from your finger, which adds movement time to the choice time. A real limitation." },
        { text: "The speed of your screen and touch sensor", ok: false, why: "Not controlled. It adds roughly the same delay to every block, so the slope survives even when the raw times do not." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "the number of choices", words: ["choice*", "lamp*", "option*", "alternative*", "number", "bit*", "information"] },
        { label: "what is measured", words: ["reaction time*", "time*", "rt", "slower", "faster", "speed", "ms", "millisecond*"] },
        { label: "a direction", words: ["slower", "faster", "longer", "shorter", "increase*", "rise*", "more", "higher", "greater", "decrease*"] },
      ],
      model: "Reaction time will increase as the number of choices goes up from 1 to 2 to 4.",
      nullModel: "Reaction time will be the same whatever the number of choices.",
    },
  },
  data: (s) => {
    const fast = s.conditions.reduce((a, c) => a + c.tooFast, 0);
    const slow = s.conditions.reduce((a, c) => a + c.tooSlow, 0);
    const errors = s.conditions.reduce((a, c) => a + c.errors, 0);
    const rising = s.measures.rt1 < s.measures.rt2 && s.measures.rt2 < s.measures.rt4;
    return {
      tables: [
        {
          caption: "Your trials",
          head: ["Condition", "Bits", "Trials", "Kept", "Mean (ms)", "SD (ms)", "Errors"],
          rows: s.conditions.map((c, i) => [c.label, BITS[i], c.n, c.kept, c.kept ? c.mean : "none", c.kept > 1 ? c.sd : "none", c.errors]),
          note: "Bits are log2 of the number of choices: 1 choice is 0 bits, 2 choices is 1 bit, 4 choices is 2 bits.",
        },
      ],
      chart: s.usable ? { kind: "line", label: "Mean reaction time by information", yLabel: "mean reaction time (ms)", xLabel: "bits", labels: ["0 bits", "1 bit", "2 bits"], series: [{ name: "You", values: s.conditions.map((c) => c.mean) }] } : null,
      exclusions: [
        "Practice trials are never counted.",
        `Pressing the wrong lamp is an error and is left out of the means (${errors} here).`,
        s.mode === "untimed" ? `Presses faster than ${CUT.fastMs} ms are left out: nobody reacts that fast, so they are guesses. This run was untimed, so there is no slow limit.` : `Presses faster than ${CUT.fastMs} ms are guesses (${fast} here). Presses slower than ${CUT.slowMs / 1000} seconds, or no press at all, are lapses (${slow} here). Both are left out.`,
      ],
      reading: !s.usable
        ? "Too few clean trials in at least one block to trust these means. Run it again."
        : rising
          ? `Your mean time rose with each step: ${s.measures.rt1}, ${s.measures.rt2}, then ${s.measures.rt4} ms.`
          : `Your means were ${s.measures.rt1}, ${s.measures.rt2} and ${s.measures.rt4} ms, which is not a steady rise.`,
    };
  },
  classSpec: {
    label: "Slope",
    unit: " ms per bit",
    dp: 0,
    meaning: "Above zero means each extra bit of choice cost time.",
    sample: [96, 118, 74, 102, 131, 58, 109, 88, 142, 97, 66, 121, 104, 81, 127, 43, 99, 113, 71, 149, 92, 107, 84, 124],
  },
  stats: (s) => {
    const y = [s.measures.rt1, s.measures.rt2, s.measures.rt4];
    const l = line(s);
    const by = Object.fromEntries(l.steps.map((w) => [w.id, w])) as Record<string, Work>;
    const v = l.value;
    const predicted = Math.round(v.intercept + v.slope * 3);
    return {
      test: "Slope of the best-fitting line",
      why: "Hick's law says reaction time rises in a straight line with the information in the choice, measured in bits. The slope of that line is how many milliseconds each extra bit costs you.",
      dataNote: s.mode === "sample" ? "These three means are a sample data set, made up for practice." : s.usable ? "These are your own three means." : "These are your own means, but too few trials were kept to trust them.",
      tables: [{ caption: "Points for the line", head: ["Choices", "x: bits", "y: mean time (ms)"], rows: CHOICES.map((n, i) => [n, BITS[i], y[i]]) }],
      steps: [
        { id: "bits", kind: "number", prompt: "How many bits of information are in a choice between 4 equally likely lamps?", answer: 2, dp: 0, hints: ["Bits are log2 of the number of choices: how many times you must halve the choices to get down to one.", "4 halves to 2, and 2 halves to 1."], working: "log2(4) = 2, because 2 × 2 = 4." },
        numStep(by.meanX, "Mean of x (the bits).", 2, ["Add 0, 1 and 2, then divide by 3."]),
        numStep(by.meanY, "Mean of y (your three mean times).", 2, ["Add the three mean times, then divide by 3."], " ms"),
        numStep(by.sxy, "For each point work out (x - mean x) × (y - mean y). Add the three answers.", 2, [`Mean x is ${fmt(v.meanX)} and mean y is ${fmt(v.meanY)}.`, "The middle point has x - mean x = 0, so it adds nothing."]),
        numStep(by.sxx, "For each point work out (x - mean x) squared. Add the three answers.", 2, ["The three values of x - mean x are -1, 0 and 1."]),
        numStep(by.slope, "The slope, in ms per bit.", 2, ["Divide the first total by the second."], " ms per bit"),
        numStep(by.intercept, "The intercept: where the line crosses 0 bits.", 2, ["Mean y minus slope × mean x."], " ms"),
        {
          id: "predict",
          kind: "number",
          prompt: "Use your line to predict the mean time for 8 choices (3 bits).",
          answer: predicted,
          dp: 0,
          unit: " ms",
          hints: ["Predicted time = intercept + slope × bits."],
          working: `${fmt(v.intercept)} + ${fmt(v.slope)} × 3 = ${predicted}`,
        },
        {
          id: "read",
          kind: "choice",
          prompt: `Your slope is ${fmt(v.slope)} ms per bit. What does it mean?`,
          options: ["Each time the number of choices doubles, your reaction time changes by about this much", "It is your fastest possible reaction time", "It is the number of mistakes per block", "It is the delay added by your screen"],
          answer: 0,
          hints: ["One more bit is one more doubling of the choices."],
          working: `Going from 1 to 2 choices, or from 2 to 4, adds one bit. ${v.slope >= REACTION_MARGIN ? "A positive slope fits Hick's law: more choice, more time." : v.slope > 0 ? "The slope is above zero but small, so it could be chance." : "A slope of zero or below does not fit Hick's law for this run."} This task uses a natural response, so a flatter slope than in textbook studies is expected. A line through three points from one person is a rough estimate.`,
        },
      ],
    };
  },
  report: {
    guide: {
      aim: "One or two sentences. What was changed, what was measured, and what you expected.",
      method: "Who took part, the design, the three conditions, how many trials in each, and what was kept the same.",
      results: "Your mean reaction time for 1, 2 and 4 choices, and the slope in ms per bit.",
      discussion: "Was the hypothesis supported? What does the slope mean? Give one limitation of this run.",
    },
    ivWords: ["choice*", "lamp*", "option*", "alternative*", "bit*", "information", "number of"],
    dvWords: ["reaction time*", "time*", "rt", "speed", "slower", "faster", "millisecond*", "ms"],
    methodWords: [
      { label: "the design", words: ["repeated measures", "within*", "same participant*", "all three", "each participant", "every condition", "every block", "each block"] },
      { label: "the number of trials", words: ["trial*"] },
      { label: "a control", words: ["random*", "shuffled", "practice", "balanced", "equal*", "same number", "counterbalanc*", "varied", "controlled", "wait"] },
    ],
    numbers: (s) => [
      { label: "Mean for 1 choice", value: s.measures.rt1, dp: 0 },
      { label: "Mean for 2 choices", value: s.measures.rt2, dp: 0 },
      { label: "Mean for 4 choices", value: s.measures.rt4, dp: 0 },
      { label: "Slope", value: line(s).value.slope, dp: 1 },
    ],
    statWords: ["slope", "ms per bit", "per bit", "gradient"],
    supported: (s) => s.usable && s.measures.slope >= REACTION_MARGIN,
    basis: `Counted as supported when your own slope is ${REACTION_MARGIN} ms per bit or more. A smaller slope could easily be chance in one run.`,
  },
};
