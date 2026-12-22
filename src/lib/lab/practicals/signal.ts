/**
 * Practical 3: signal detection. A grid of rings flashes up and is covered.
 * On half the trials one ring has a small gap (the target). The student says
 * yes or no. 4 practice trials, then 40 scored: 20 with a target, 20 without.
 * With 20 of each, every rate is a multiple of 0.05, so z can be read from a
 * short table.
 */
import type { Pad, Planned, Practical, RunMode, RunSummary, StatStep, Table, TrialRow } from "../practical";
import { criterion, dPrime, fmt, round, sdtRates, zOf, type Work } from "../stats";
import { balancedOrder, between, seeded } from "../trials";
import { numStep, pct } from "./shared";

export const RINGS = 12;
const PRACTICE = 4;
const PER_KIND = 20;
/** Guessing gives a d\u2032 above zero about half the time. With 20 trials of each kind it rarely reaches this. */
export const SIGNAL_MARGIN = 0.7;
const CONDITIONS = [
  { id: "signal", label: "Target there" },
  { id: "noise", label: "No target" },
];
const PADS: Record<string, Pad> = {
  yes: { id: "yes", label: "Yes, a gap", key: "y" },
  no: { id: "no", label: "No gap", key: "n" },
};

function plan(seed: number): Planned[] {
  const rand = seeded(seed);
  const one = (signal: boolean, practice: boolean): Planned => {
    const target = signal ? between(0, RINGS - 1, rand) : -1;
    // -1 is a closed ring. The target ring carries the angle of its gap, in degrees.
    const gaps = Array.from({ length: RINGS }, (_, i) => (i === target ? between(0, 7, rand) * 45 : -1));
    return { c: signal ? "signal" : "noise", b: 0, p: practice, stim: { t: "rings", gaps, target }, answer: signal ? "yes" : "no", pads: ["yes", "no"], fore: between(600, 1000, rand) };
  };
  const practice = Array.from({ length: PRACTICE }, (_, i) => one(i % 2 === 0, true));
  const scored = [...Array.from({ length: PER_KIND }, () => one(true, false)), ...Array.from({ length: PER_KIND }, () => one(false, false))];
  return [...practice, ...balancedOrder(scored, (t) => t.c, rand, 4)];
}

function worked(m: Record<string, number>) {
  const rates = sdtRates(m.hits, m.nSignal, m.fas, m.nNoise, 3);
  const d = dPrime(rates.value.hitRate, rates.value.faRate, 2);
  const c = criterion(rates.value.hitRate, rates.value.faRate, 2);
  return { rates, d, c };
}

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const scored = rows.filter((r) => !r.p);
  const signal = scored.filter((r) => r.c === "signal");
  const noise = scored.filter((r) => r.c === "noise");
  const hits = signal.filter((r) => r.r === "yes").length;
  const fas = noise.filter((r) => r.r === "yes").length;
  const counts = { hits, misses: signal.length - hits, fas, crs: noise.length - fas, nSignal: signal.length, nNoise: noise.length };
  const w = worked(counts);
  const usable = signal.length >= 10 && noise.length >= 10;
  const cond = (id: string, label: string, list: TrialRow[], right: number) => ({ id, label, n: list.length, kept: list.length, errors: list.length - right, tooFast: 0, tooSlow: 0, mean: pct(right, list.length), sd: 0 });
  return {
    mode,
    conditions: [cond("signal", "Target there", signal, hits), cond("noise", "No target", noise, noise.length - fas)],
    measures: { ...counts, hitRate: w.rates.value.hitRate, faRate: w.rates.value.faRate, dprime: w.d.value.dPrime, criterion: w.c.value },
    diff: usable ? w.d.value.dPrime : null,
    usable,
  };
}

function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  const rows: TrialRow[] = [];
  for (let i = 0; i < PER_KIND * 2; i++) {
    const signal = i % 2 === 0;
    const yes = rand() < (signal ? 0.78 : 0.16);
    rows.push({ c: signal ? "signal" : "noise", b: 0, ok: yes === signal, r: yes ? "yes" : "no" });
  }
  return rows;
}

/** p to z for the rates a 20-trial count can give, plus the two corrected ends. */
export function zTable(): Table {
  const ps = [0.025, ...Array.from({ length: 19 }, (_, i) => round((i + 1) * 0.05, 2)), 0.975];
  return { caption: "z table", head: ["Rate", "z"], rows: ps.map((p) => [fmt(p, 3), fmt(zOf(p), 2)]), note: "Find your rate in the left column and read z on the right. Rates under 0.5 have a minus z." };
}

const lean = (c: number) => (c > 0.1 ? 1 : c < -0.1 ? 0 : 2);

export const SIGNAL: Practical = {
  id: "signal-detection",
  kind: "detect",
  conditions: CONDITIONS,
  pads: PADS,
  cutoffs: null,
  flashMs: 150,
  intro: {
    task: ["A grid of rings flashes for a moment and is then covered.", "On half the trials one ring has a small gap in it. Say if you saw a gap: yes or no.", "It is meant to be hard. Guess when you are not sure. On a keyboard press Y or N."],
    size: "4 practice trials, then 40 that count: half with a gap, half without. About 3 minutes.",
    untimed: "The rings stay on screen until you answer, with no flash and no cover.",
  },
  plan,
  summarise,
  sampleRows,
  headline: (s) => ({ hits: s.measures.hits, fas: s.measures.fas, dprime: s.measures.dprime, criterion: s.measures.criterion }),
  design: {
    design: {
      q: "You saw both kinds of trial yourself. What is this design called?",
      options: ["Repeated measures (within participants)", "Independent groups (between participants)", "A longitudinal study", "A questionnaire study"],
      answer: 0,
      why: "The same person answers on target trials and on no-target trials.",
    },
    iv: {
      q: "What did the experimenter change on purpose (the independent variable)?",
      options: ["Whether you said yes or no", "Whether a ring with a gap was there or not", "How sure you felt", "The number of rings"],
      answer: 1,
      why: "Target there or not there. The number of rings stayed the same on every trial.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["Where the gap was", "How long the rings stayed up", "Your answer, yes or no, on each trial", "Your eyesight"],
      answer: 2,
      why: "Each yes or no is sorted into a hit, a miss, a false alarm or a correct rejection.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "The same number of trials with and without a target", ok: true, why: "20 of each, so a gap was as likely as no gap and the odds did not push you towards yes or no." },
        { text: "The rings stayed up for the same short time on every trial", ok: true, why: "The same flash each time, then the cover." },
        { text: "A cover came up after every display", ok: true, why: "It stops the picture lingering after it goes, so everyone gets the same short look." },
        { text: "The gap could be in any ring and point any way", ok: true, why: "So you could not stare at one spot." },
        { text: "How bright your screen was", ok: false, why: "Not controlled. A dim screen makes the gap harder to see and lowers d′." },
        { text: "How willing you were to say yes when unsure", ok: false, why: "Not controlled, and it does not need to be. Signal detection measures it: that is the criterion." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "target there or not", words: ["target*", "gap*", "signal*", "present", "absent", "there", "noise"] },
        { label: "what is measured", words: ["yes", "hit*", "false alarm*", "answer*", "respon*", "detect*", "d'", "d prime", "sensitivity", "say", "report*"] },
        { label: "a direction", words: ["more", "higher", "greater", "above", "often", "less", "lower", "better", "positive"] },
      ],
      model: "I will say yes more often when a gap is there than when it is not, so d′ will be above zero.",
      nullModel: "I will say yes equally often with and without a gap, so d′ will be zero.",
    },
  },
  data: (s) => {
    const m = s.measures;
    return {
      tables: [
        {
          caption: "Your answers",
          head: ["", "You said yes", "You said no", "Trials"],
          rows: [
            ["Gap there", `${m.hits} hits`, `${m.misses} misses`, m.nSignal],
            ["No gap", `${m.fas} false alarms`, `${m.crs} correct rejections`, m.nNoise],
          ],
        },
      ],
      chart: { kind: "bars", label: "How often you said yes", unit: "%", items: [{ label: "Gap there", value: pct(m.hits, m.nSignal), highlight: true }, { label: "No gap", value: pct(m.fas, m.nNoise) }] },
      exclusions: ["Practice trials are never counted.", "No scored trial is left out. Every answer is a hit, a miss, a false alarm or a correct rejection.", ...(s.mode === "untimed" ? ["This run was untimed: the rings stayed on screen, so it was much easier than the flashed version."] : [])],
      reading: !s.usable ? "Not enough trials to work with. Run it again." : `You said yes on ${pct(m.hits, m.nSignal)}% of trials with a gap and on ${pct(m.fas, m.nNoise)}% of trials without one.`,
    };
  },
  classSpec: {
    label: "d′",
    unit: "",
    dp: 2,
    meaning: "Above zero means you could tell target trials from no-target trials.",
    sample: [1.68, 2.12, 1.36, 2.49, 1.05, 1.88, 2.32, 0.78, 1.52, 2.05, 1.71, 2.93, 1.24, 1.96, 0.52, 2.2, 1.6, 1.81, 2.56, 1.12, 1.43, 2.38, 1.77, 0.94],
  },
  stats: (s) => {
    const m = s.measures;
    const w = worked(m);
    const r = Object.fromEntries([...w.rates.steps, ...w.d.steps, ...w.c.steps].map((x) => [x.id, x])) as Record<string, Work>;
    const corrected = w.rates.value.corrected;
    const c = w.c.value;
    const steps: StatStep[] = [
      numStep(r.hitRate, `Hit rate: you had ${m.hits} hits in ${m.nSignal} trials with a gap.`, 3, ["Hits divided by the number of trials with a gap.", ...(m.hits <= 0 || m.hits >= m.nSignal ? [`A rate of exactly 0 or 1 has no z score. Use 1 / (2 × ${m.nSignal}) in place of 0, or 1 minus that in place of 1.`] : [])]),
      numStep(r.faRate, `False-alarm rate: you had ${m.fas} false alarms in ${m.nNoise} trials with no gap.`, 3, ["False alarms divided by the number of trials with no gap.", ...(m.fas <= 0 || m.fas >= m.nNoise ? [`A rate of exactly 0 or 1 has no z score. Use 1 / (2 × ${m.nNoise}) in place of 0, or 1 minus that in place of 1.`] : [])]),
      numStep(r.zHit, "z for your hit rate. Read it from the z table.", 2, ["Find your hit rate in the left column of the z table."]),
      numStep(r.zFa, "z for your false-alarm rate.", 2, ["Find your false-alarm rate in the z table. Under 0.5 the z has a minus sign."]),
      numStep(r.dPrime, "d′, your sensitivity.", 2, ["d′ is z for hits minus z for false alarms.", "Taking away a minus number is the same as adding it."]),
      numStep(r.criterion, "c, your criterion.", 2, ["Add the two z scores, halve the total, then flip the sign."]),
      {
        id: "lean",
        kind: "choice",
        prompt: `Your criterion is ${fmt(c)}. Which way did you lean when unsure?`,
        options: ["Towards saying yes (a loose criterion)", "Towards saying no (a strict criterion)", "No clear lean either way"],
        answer: lean(c),
        hints: ["A criterion above zero means you needed more evidence before saying yes. Below zero means you said yes easily."],
        working: c > 0.1 ? "c is above zero: you said no unless you were fairly sure. Fewer false alarms, but more misses." : c < -0.1 ? "c is below zero: you said yes easily. More hits, but more false alarms too." : "c is close to zero: your misses and false alarms were about balanced.",
      },
      {
        id: "read",
        kind: "choice",
        prompt: "Two people both get 80% hits. Asha has 10% false alarms and Rohan has 40%. Who is better at telling a gap from no gap?",
        options: ["They are equal, because the hit rates are equal", "Asha", "Rohan"],
        answer: 1,
        hints: ["A hit rate alone cannot tell you. Someone who says yes to everything gets 100% hits."],
        working: "Asha. Rohan gets his hits partly by saying yes a lot. d′ uses both rates, so it separates how well you see from how willing you are to say yes.",
      },
    ];
    return {
      test: "Sensitivity (d′) and criterion (c)",
      why: "Percent correct mixes two things: how well you can see the gap, and how willing you are to say yes. Signal detection pulls them apart. d′ is how well you see it. c is how willing you are.",
      dataNote: (s.mode === "sample" ? "These counts are a sample data set, made up for practice." : "These are your own counts.") + (corrected ? " One of your rates was exactly 0 or 1, so the usual correction is used." : ""),
      tables: [{ caption: "Your counts", head: ["", "Yes", "No", "Trials"], rows: [["Gap there", m.hits, m.misses, m.nSignal], ["No gap", m.fas, m.crs, m.nNoise]] }, zTable()],
      steps,
    };
  },
  report: {
    guide: {
      aim: "One or two sentences. What was changed, what was measured, and what you expected.",
      method: "Who took part, the design, the two kinds of trial, how many of each, and what was kept the same.",
      results: "Your hit rate, false-alarm rate, d′ and criterion.",
      discussion: "Was the hypothesis supported? What do d′ and c say about you? Give one limitation of this run.",
    },
    ivWords: ["target*", "gap*", "signal*", "present", "absent", "noise"],
    dvWords: ["yes", "hit*", "false alarm*", "answer*", "respon*", "detect*", "sensitivity", "d'", "d prime", "criterion"],
    methodWords: [
      { label: "the design", words: ["repeated measures", "within*", "same participant*", "both kinds", "both types", "each participant", "both conditions"] },
      { label: "the number of trials", words: ["trial*"] },
      { label: "a control", words: ["random*", "mixed", "practice", "equal*", "same number", "half", "mask*", "cover*", "same time", "flash*", "controlled"] },
    ],
    numbers: (s) => [
      { label: "Hit rate", value: s.measures.hitRate, dp: 2, alt: Math.round(s.measures.hitRate * 100) },
      { label: "False-alarm rate", value: s.measures.faRate, dp: 2, alt: Math.round(s.measures.faRate * 100) },
      { label: "d′", value: s.measures.dprime, dp: 2 },
      { label: "Criterion", value: s.measures.criterion, dp: 2 },
    ],
    statWords: ["d'", "d prime", "d-prime", "dprime", "sensitivity"],
    supported: (s) => s.usable && s.measures.dprime >= SIGNAL_MARGIN,
    basis: `Counted as supported when your own d\u2032 is ${SIGNAL_MARGIN} or more. A smaller d\u2032 can come from guessing.`,
  },
};
