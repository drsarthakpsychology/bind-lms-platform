/**
 * Practical 5: the Müller-Lyer illusion by the method of adjustment. The
 * standard line has fins pointing outward and is always 160 units long. The
 * student sets a plain line to look equal. One practice run, then 8 runs:
 * 4 ascending (the plain line starts clearly too short) and 4 descending
 * (it starts clearly too long), in the order A D D A D A A D.
 * Lengths are in screen units, not millimetres: screens differ, so the
 * constant error is also given as a percentage of the standard.
 */
import type { Planned, Practical, RunMode, RunSummary, StatStep, TrialRow } from "../practical";
import { fmt, mean, round, sd, type Work } from "../stats";
import { between, seeded } from "../trials";
import { gaussian, numStep } from "./shared";

export const ML_STANDARD = 160;
export const ML_MIN = 60;
export const ML_MAX = 260;
const ORDER = ["asc", "desc", "desc", "asc", "desc", "asc", "asc", "desc"] as const;
const CONDITIONS = [
  { id: "asc", label: "Ascending" },
  { id: "desc", label: "Descending" },
];

const startFor = (dir: "asc" | "desc", rand: () => number) => (dir === "asc" ? between(88, 112, rand) : between(208, 232, rand));

function plan(seed: number): Planned[] {
  const rand = seeded(seed);
  const run = (dir: "asc" | "desc", b: number, p: boolean): Planned => ({ c: dir, b, p, stim: { t: "adjust", standard: ML_STANDARD, start: startFor(dir, rand), dir }, answer: "", pads: [], fore: 0 });
  return [run("asc", 0, true), ...ORDER.map((d, i) => run(d, i + 1, false))];
}

function worked(series: Record<string, number[]>) {
  const asc = mean(series.asc ?? [], 2);
  const desc = mean(series.desc ?? [], 2);
  const pse = round((asc.value + desc.value) / 2, 2);
  const ce = round(pse - ML_STANDARD, 2);
  const cePct = round((ce / ML_STANDARD) * 100, 1);
  const spread = sd([...(series.asc ?? []), ...(series.desc ?? [])], 2);
  return { asc, desc, pse, ce, cePct, spread };
}

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const scored = rows.filter((r) => !r.p && typeof r.v === "number");
  const of = (id: string) => scored.filter((r) => r.c === id).map((r) => r.v as number);
  const series = { asc: of("asc"), desc: of("desc") };
  const w = worked(series);
  const usable = series.asc.length >= 3 && series.desc.length >= 3;
  const cond = (id: string, label: string, xs: number[], m: number) => ({ id, label, n: xs.length, kept: xs.length, errors: 0, tooFast: 0, tooSlow: 0, mean: Math.round(m), sd: Math.round(sd(xs, 2).value) });
  return {
    mode,
    conditions: [cond("asc", "Ascending", series.asc, w.asc.value), cond("desc", "Descending", series.desc, w.desc.value)],
    measures: { standard: ML_STANDARD, meanAsc: w.asc.value, meanDesc: w.desc.value, pse: w.pse, ce: w.ce, cePct: w.cePct, sd: w.spread.value },
    series,
    diff: usable ? w.cePct : null,
    usable,
  };
}

function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  return ORDER.map((c, i) => ({ c, b: i + 1, v: Math.round(ML_STANDARD + (c === "asc" ? 14 : 24) + gaussian(rand) * 5), s: String(startFor(c, rand)) }));
}

export const MULLER: Practical = {
  id: "muller-lyer",
  kind: "adjust",
  conditions: CONDITIONS,
  pads: {},
  cutoffs: null,
  intro: {
    task: ["The top line has fins. The bottom line is plain.", "Change the length of the bottom line until the two lines look equal. Judge the lines, not the fins.", "Go by eye. Do not measure with a finger or the edge of the screen."],
    size: "One practice run, then 8 runs that count: 4 start too short and 4 start too long. About 3 minutes.",
    untimed: "This task has no clock. Take as long as you like on each run.",
  },
  plan,
  summarise,
  sampleRows,
  // finsOut is the key the Lab home and the app already read: how far off, as a percentage.
  headline: (s) => ({ finsOut: s.measures.cePct, pse: s.measures.pse, ce: s.measures.ce }),
  design: {
    design: {
      q: "You changed a line yourself until it looked equal to the standard. What is this method called?",
      options: ["The method of adjustment", "The method of constant stimuli", "A questionnaire", "Free recall"],
      answer: 0,
      why: "In the method of adjustment the participant controls the comparison and stops when it matches the standard.",
    },
    ivTitle: "What is compared",
    iv: {
      q: "What does this practical compare?",
      options: ["The length you set the plain line to, against the true length of the line with fins", "Ascending against descending runs", "The colour of the lines", "The time you took"],
      answer: 0,
      why: "The fins are what might change how long the line looks. Your PSE is compared with the true length, 160 units. Starting short or long is a control that cancels the habit of stopping early.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["The time you took", "The number of taps", "The length at which you said the two lines looked equal", "The angle of the fins"],
      answer: 2,
      why: "Each run gives one setting. Their mean is the point of subjective equality.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "The line with fins was the same length on every run", ok: true, why: "Always 160 units." },
        { text: "Half the runs started too short and half too long", ok: true, why: "People often stop a little early (some go a little too far instead). Starting short, stopping early leaves the line too short; starting long, too long. Using both kinds of run cancels either habit out." },
        { text: "Ascending and descending runs came in a balanced order", ok: true, why: "A D D A D A A D, so neither kind was always first." },
        { text: "The starting length changed a little each time", ok: true, why: "So you could not count taps to reach the same place." },
        { text: "The size of your screen and how far you sat from it", ok: false, why: "Not controlled. That is why lengths are in screen units and the error is also given as a percentage." },
        { text: "Whether you already knew the illusion", ok: false, why: "Not controlled. Knowing about it usually does not remove the illusion, which is itself an interesting result." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "the lines", words: ["fins", "fin", "plain", "standard", "comparison", "line*", "arrow*", "illusion"] },
        { label: "what is measured", words: ["length*", "setting*", "set", "pse", "point of subjective equality", "constant error", "error", "longer", "shorter", "match*", "equal"] },
        { label: "a direction", words: ["longer", "shorter", "above", "below", "positive", "negative", "over*", "under*", "more", "greater", "bigger", "larger"] },
      ],
      model: "The plain line will be set longer than the standard, so the constant error will be above zero.",
      nullModel: "The plain line will be set equal to the standard, so the constant error will be zero.",
    },
  },
  data: (s) => {
    const m = s.measures;
    const asc = s.series?.asc ?? [];
    const desc = s.series?.desc ?? [];
    return {
      tables: [
        {
          caption: "Your settings (standard = 160 units)",
          head: ["Run type", "Settings", "Mean", "SD"],
          rows: [
            ["Ascending", asc.join(", ") || "none", asc.length ? fmt(m.meanAsc) : "none", s.conditions[0].sd],
            ["Descending", desc.join(", ") || "none", desc.length ? fmt(m.meanDesc) : "none", s.conditions[1].sd],
          ],
          note: "A setting is the length of the plain line when you said the two looked equal.",
        },
      ],
      chart: s.usable ? { kind: "bars", label: "Mean setting against the standard", unit: " units", items: [{ label: "Standard", value: ML_STANDARD }, { label: "Ascending", value: round(m.meanAsc, 1), highlight: true }, { label: "Descending", value: round(m.meanDesc, 1), highlight: true }] } : null,
      exclusions: ["The practice run is never counted.", "No scored run is left out. With only 8 settings, every one matters."],
      reading: !s.usable ? "Not all runs were finished, so there is too little to work with. Run it again." : m.ce > 0 ? `On average you set the plain line to ${fmt(m.pse, 1)} units to match a 160 unit line with fins.` : `On average you set the plain line to ${fmt(m.pse, 1)} units, which is not longer than the 160 unit standard.`,
    };
  },
  classSpec: {
    label: "Constant error",
    unit: "% of the standard",
    dp: 1,
    meaning: "Above zero means the line with fins looked longer than it is.",
    sample: [11.9, 8.4, 14.7, 6.2, 10.3, 17.5, 9.1, 12.8, 4.4, 13.6, 7.8, 15.9, 10.9, 2.5, 11.2, 19.4, 8.8, 12.2, 5.6, 14.1, 9.7, 16.3, -1.3, 10.6],
  },
  stats: (s) => {
    const w = worked(s.series ?? {});
    // An unfinished run has no settings; the steps then show zeros instead of breaking.
    const none = (id: string): Work => ({ id, label: "", formula: "No settings to work with.", value: 0 });
    const index = (steps: Work[]) => ({ mean: none("mean"), sd: none("sd"), ...Object.fromEntries(steps.map((x) => [x.id, x])) }) as Record<string, Work>;
    const asc = index(w.asc.steps);
    const desc = index(w.desc.steps);
    const sp = index(w.spread.steps);
    const all = [...(s.series?.asc ?? []), ...(s.series?.desc ?? [])];
    const gap = round(w.desc.value - w.asc.value, 2);
    const steps: StatStep[] = [
      numStep({ ...asc.mean, id: "meanAsc" }, "Mean of your ascending settings.", 2, [`Add the ${s.series?.asc?.length ?? 0} ascending settings and divide by how many there are.`], " units"),
      numStep({ ...desc.mean, id: "meanDesc" }, "Mean of your descending settings.", 2, ["Same sum for the descending runs."], " units"),
      { id: "pse", kind: "number", prompt: "Point of subjective equality (PSE): the mean of the two means.", answer: w.pse, dp: 2, unit: " units", hints: ["Add the ascending mean and the descending mean, then halve."], working: `(${fmt(w.asc.value)} + ${fmt(w.desc.value)}) / 2 = ${fmt(w.pse)}` },
      { id: "ce", kind: "number", prompt: "Constant error: PSE minus the standard (160).", answer: w.ce, dp: 2, unit: " units", hints: ["Keep the sign. Plus means you set the plain line too long."], working: `${fmt(w.pse)} - 160 = ${fmt(w.ce)}` },
      { id: "cePct", kind: "number", prompt: "Constant error as a percentage of the standard.", answer: w.cePct, dp: 1, unit: "%", hints: ["Divide the constant error by 160, then multiply by 100."], working: `${fmt(w.ce)} / 160 × 100 = ${fmt(w.cePct, 1)}` },
      numStep({ ...sp.sd, id: "sdAll" }, `Standard deviation of all ${all.length} settings (the variable error).`, 2, [`The mean of all ${all.length} settings is ${fmt(sp.mean.value)}.`, `Take each setting minus that mean, square it, add them up, divide by ${all.length - 1}, then take the square root.`, sp.ss ? `The squares add up to ${fmt(sp.ss.value)}.` : ""].filter(Boolean), " units"),
      {
        id: "read",
        kind: "choice",
        prompt: `Your constant error is ${fmt(w.ce)} units (${fmt(w.cePct, 1)}%). What does it show?`,
        options: ["The line with fins looked longer to you than it really is", "The line with fins looked shorter to you than it really is", "No clear illusion in this run"],
        answer: w.cePct >= 1 ? 0 : w.cePct <= -1 ? 1 : 2,
        hints: ["You stretched the plain line until it matched how long the standard LOOKED. Compare your PSE with 160."],
        working: w.cePct >= 1 ? "A PSE above 160 means the plain line had to be made longer to look equal. The outward fins made the standard look longer than it is." : w.cePct <= -1 ? "A PSE below 160 means the standard looked shorter to you. That is the opposite of the usual result for outward fins." : "Your PSE is within 1% of the standard, so this run shows no clear illusion.",
      },
      {
        id: "runs",
        kind: "choice",
        prompt: `Your descending mean minus your ascending mean is ${fmt(gap)} units. Why use both kinds of run?`,
        options: ["To make the task longer", "Because stopping early or late pushes ascending and descending settings apart, and using both cancels that out", "Because ascending runs are more accurate", "To measure reaction time"],
        answer: 1,
        hints: ["Think about what happens if you stop as soon as the lines look roughly equal."],
        working: "People often stop a little early (some go a little too far instead). Starting short, stopping early leaves the line too short; starting long, too long. Averaging the two kinds of run cancels either habit out of the PSE.",
      },
    ];
    return {
      test: "Point of subjective equality and constant error",
      why: "The PSE is the length at which the plain line looks equal to the standard. The constant error is how far the PSE sits from the true length. The standard deviation shows how steady your settings were.",
      dataNote: s.mode === "sample" ? "These settings are a sample data set, made up for practice." : "These are your own settings.",
      tables: [{ caption: "Settings (standard = 160 units)", head: ["Run type", "Settings"], rows: [["Ascending", (s.series?.asc ?? []).join(", ")], ["Descending", (s.series?.desc ?? []).join(", ")]] }],
      steps,
    };
  },
  report: {
    guide: {
      aim: "One or two sentences. What was being measured, and what you expected.",
      method: "Who took part, the method, the standard and comparison lines, the ascending and descending runs, and what was kept the same.",
      results: "Your ascending mean, descending mean, PSE and constant error.",
      discussion: "Was the hypothesis supported? Why might the fins change how long the line looks? Give one limitation.",
    },
    ivWords: ["fins", "fin", "illusion", "standard", "ascending", "descending", "arrow*", "start*"],
    dvWords: ["length*", "setting*", "pse", "point of subjective equality", "constant error", "error", "match*", "judg*", "perceiv*", "look*"],
    methodWords: [
      { label: "the method", words: ["method of adjustment", "adjust*"] },
      { label: "the runs", words: ["run*", "trial*", "ascending", "descending"] },
      { label: "a control", words: ["balanced", "counterbalanc*", "same length", "practice", "half", "order", "controlled", "equal number", "varied", "constant"] },
    ],
    numbers: (s) => [
      { label: "Ascending mean", value: s.measures.meanAsc, dp: 1 },
      { label: "Descending mean", value: s.measures.meanDesc, dp: 1 },
      { label: "PSE", value: s.measures.pse, dp: 1 },
      { label: "Constant error", value: s.measures.ce, dp: 1 },
    ],
    statWords: ["pse", "point of subjective equality", "constant error"],
    supported: (s) => s.measures.cePct >= 1,
    basis: "Counted as supported when your own constant error is 1% of the standard or more.",
  },
};
