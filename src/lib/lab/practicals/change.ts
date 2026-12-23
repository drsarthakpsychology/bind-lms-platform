/**
 * Practical 7: change detection (visual working memory). Coloured squares in
 * a 6 by 4 grid, up for half a second, a 900 ms blank, then ONE square back in
 * its old place until the answer: same colour, or changed? Displays of 2, 4, 6
 * and 8 squares, 10 of each in mixed order, half with the square changed to a
 * colour not already on screen. Two practice displays first, never scored.
 *
 * K depends on what is shown at test (Rouder and others, 2011):
 *   one square back     K = N x (hits - false alarms)
 *   all squares back    K = N x (hits - false alarms) / (1 - false alarms)
 * App builds up to 304 can only draw all the squares, so they are sent that
 * version (CHANGE_WHOLE) and their rows are scored with the second formula.
 * The rows say which version was run (measures.probe: 1 one square, 0 all).
 * Runs saved before this have no `probe`: all squares came back but the first
 * formula was used, so their K is kept as it was saved and marked as not
 * comparable.
 *
 * The comparison across the class is the share right with 2 squares minus the
 * share right with 8.
 */
import type { Pad, Planned, Practical, RunMode, RunSummary, StatStep, Table, TrialRow } from "../practical";
import { fmt, round } from "../stats";
import { seeded, shuffled } from "../trials";
import { pairedNumbers, pairedPlan, pct, type PairedOpts } from "./shared";

/**
 * The older task's eight colours plus brown, with names for screen readers. The older task had
 * only eight, so with 8 squares a change had no unused colour left and the square went blank.
 */
export const CD_COLOURS = [
  { css: "#d32f2f", name: "red" },
  { css: "#1976d2", name: "blue" },
  { css: "#388e3c", name: "green" },
  { css: "#fbc02d", name: "yellow" },
  { css: "#7b1fa2", name: "purple" },
  { css: "#f57c00", name: "orange" },
  { css: "#212121", name: "black" },
  { css: "#00acc1", name: "turquoise" },
  { css: "#795548", name: "brown" },
] as const;
export const CD_SIZES = [2, 4, 6, 8] as const;
export const CD_GRID = { cols: 6, rows: 4 } as const;
export const CD_STUDY_MS = 500;
export const CD_BLANK_MS = 900;
const PER_SIZE = 10;
/** Two displays in ten: the smallest drop in the share right that counts as a drop. */
export const CHANGE_MARGIN = 20;
/** Below this with only 2 squares, the answers look like guesses, and a drop means nothing. */
export const CHANGE_FLOOR = 75;

const CONDITIONS = CD_SIZES.map((n) => ({ id: `n${n}`, label: `${n} squares` }));
const PADS: Record<string, Pad> = {
  same: { id: "same", label: "Same", key: "s" },
  changed: { id: "changed", label: "Changed", key: "d" },
};

/** One display: which cells, which colours, and (on a change trial) the new colour. Pure given `rand`. */
export function makeDisplay(size: number, changed: boolean, rand: () => number, single = true): Extract<Planned["stim"], { t: "squares" }> {
  const cells = shuffled(Array.from({ length: CD_GRID.cols * CD_GRID.rows }, (_, i) => i), rand).slice(0, size);
  const picked = shuffled(CD_COLOURS, rand).slice(0, size);
  const changeAt = Math.floor(rand() * size);
  const unused = CD_COLOURS.filter((c) => !picked.includes(c));
  const fresh = unused[Math.floor(rand() * unused.length)];
  return { t: "squares", ...(single ? { probe: true as const } : {}), cells, colours: picked.map((c) => c.css), names: picked.map((c) => c.name), changed, changeAt, newColour: fresh.css, newName: fresh.name, studyMs: CD_STUDY_MS, blankMs: CD_BLANK_MS };
}

const trial = (size: number, changed: boolean, p: boolean, rand: () => number, single: boolean): Planned => ({ c: `n${size}`, b: size, p, stim: makeDisplay(size, changed, rand, single), answer: changed ? "changed" : "same", pads: ["same", "changed"], fore: 500 });

function makePlan(seed: number, single: boolean): Planned[] {
  const rand = seeded(seed);
  const practice = [trial(2, true, true, rand, single), trial(4, false, true, rand, single)];
  const scored: Planned[] = [];
  for (const n of CD_SIZES) for (let k = 0; k < PER_SIZE; k++) scored.push(trial(n, k % 2 === 0, false, rand, single));
  return [...practice, ...shuffled(scored, rand)];
}
const plan = (seed: number) => makePlan(seed, true);

/** One answered display, as stored. "one-" marks the version where one square comes back. */
export function changeRow(t: Planned, said: "same" | "changed"): TrialRow {
  const changed = t.stim.t === "squares" && t.stim.changed;
  const row: TrialRow = { c: t.c, b: t.b, ok: said === t.answer, s: `${t.stim.t === "squares" && t.stim.probe ? "one-" : ""}${changed ? "change" : "same"}`, r: said };
  if (t.p) row.p = true;
  return row;
}

type SizeCounts = { n: number; changes: number; hits: number; sames: number; fas: number; right: number };

function counts(rows: readonly TrialRow[], size: number): SizeCounts {
  const at = rows.filter((r) => !r.p && r.c === `n${size}`);
  const change = at.filter((r) => r.s === "change" || r.s === "one-change");
  const same = at.filter((r) => r.s === "same" || r.s === "one-same");
  return { n: at.length, changes: change.length, hits: change.filter((r) => r.r === "changed").length, sames: same.length, fas: same.filter((r) => r.r === "changed").length, right: at.filter((r) => r.ok).length };
}

const rate = (part: number, whole: number) => (whole > 0 ? part / whole : 0);
/** K before flooring. Always answering changed gives 0 in both versions. */
export function rawK(size: number, hit: number, fa: number, single: boolean): number {
  if (single) return size * (hit - fa);
  return fa < 1 ? (size * (hit - fa)) / (1 - fa) : 0;
}
const rawOf = (size: number, c: SizeCounts, single: boolean) => rawK(size, rate(c.hits, c.changes), rate(c.fas, c.sames), single);
/** K as shown: floored at 0, one decimal place. */
const shown = (k: number) => Math.max(0, round(k, 1));

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const by = CD_SIZES.map((n) => ({ n, c: counts(rows, n) }));
  const usable = by.every(({ c }) => c.n >= 4 && c.changes >= 1 && c.sames >= 1);
  const single = !rows.some((r) => !r.p && (r.s === "change" || r.s === "same"));
  const raw = by.map(({ n, c }) => rawOf(n, c, single));
  const ks = raw.map(shown);
  const acc = by.map(({ c }) => pct(c.right, c.n));
  const eight = by[by.length - 1].c;
  const measures: Record<string, number> = { /* The mean of the two largest sizes, never the highest K: that picks out the luckiest size. */ k: shown((raw[2] + raw[3]) / 2), probe: single ? 1 : 0, hits8: eight.hits, changes8: eight.changes, fas8: eight.fas, sames8: eight.sames };
  by.forEach(({ n }, i) => {
    measures[`k${n}`] = ks[i];
    measures[`acc${n}`] = acc[i];
  });
  measures.drop = acc[0] - acc[acc.length - 1];
  return {
    mode,
    conditions: by.map(({ n, c }, i) => ({ id: `n${n}`, label: `${n} squares`, n: c.n, kept: c.n, errors: c.n - c.right, tooFast: 0, tooSlow: 0, mean: acc[i], sd: 0 })),
    measures,
    series: { k: ks, acc },
    diff: usable ? measures.drop : null,
    usable,
  };
}

/** A made-up but realistic run: about 3 squares held, the rest guessed. */
function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  const held = 3.2;
  return plan(seed)
    .filter((t) => !t.p)
    .map((t) => {
      const changed = t.stim.t === "squares" && t.stim.changed;
      // The changed square was held with chance held / N; if not held, a guess with a slight lean to "same".
      const inMind = rand() < Math.min(1, held / t.b);
      const said = changed ? (inMind || rand() < 0.4 ? "changed" : "same") : inMind || rand() >= 0.3 ? "same" : "changed";
      return changeRow(t, said);
    });
}

/** Sample participants: [share right with 8 squares, share right with 2], percent. Made up for practice. */
const GROUP: [number, number][] = [
  [70, 100],
  [50, 100],
  [80, 100],
  [60, 90],
  [60, 100],
  [40, 80],
  [70, 90],
];

const onlyOne = (s: RunSummary) => s.measures.probe === 1;
/** Saved before the scoring was put right. */
export const oldChangeRun = (measures: Record<string, number> | undefined): boolean => !!measures && measures.probe === undefined;
const OLD_NOTE = "This run is from an older version of the task, scored in a way that was not right for it. Its K is kept as it was, but do not compare it with newer runs. Run the task again for a new one.";

function paired(s: RunSummary): PairedOpts {
  return {
    first: "8 squares",
    second: "2 squares",
    unit: "%",
    own: s.usable ? { first: s.measures.acc8, second: s.measures.acc2 } : null,
    group: GROUP,
    positiveMeans: "more displays right with 2 squares than with 8",
    ifReliable: "In this practice group, more squares meant more mistakes.",
    ifNot: "That does not show the number of squares makes no difference, only that this small group did not show it clearly.",
  };
}

/** The made-up example used for K when a run has no usable data of its own. */
const K_EXAMPLE = { hits8: 3, changes8: 5, fas8: 1, sames8: 5 };

/** Working out K for 8 squares, step by step, from the student's own answers (or a labelled example). */
function kSteps(s: RunSummary): { table: Table; steps: StatStep[]; own: boolean } {
  const own = s.usable;
  const m = own ? s.measures : K_EXAMPLE;
  const h = round(rate(m.hits8, m.changes8), 2);
  const fa = round(rate(m.fas8, m.sames8), 2);
  // From the unrounded rates, so it matches K in the data table (which shows it to one place).
  const single = onlyOne(s);
  const k = round(rawK(8, rate(m.hits8, m.changes8), rate(m.fas8, m.sames8), single), 2);
  const allFalse = !single && m.fas8 >= m.sames8;
  const top = `8 x (${m.hits8}/${m.changes8} - ${m.fas8}/${m.sames8})`;
  const sum = single ? top : `${top} / (1 - ${m.fas8}/${m.sames8})`;
  const who = own ? "your" : "the example's";
  return {
    own,
    table: {
      caption: own ? "Your answers with 8 squares" : "Example answers with 8 squares (made up)",
      head: ["Display", "Shown", "You said changed"],
      rows: [
        ["One square changed", m.changes8, m.hits8],
        ["Nothing changed", m.sames8, m.fas8],
      ],
      note: "Saying changed when one did is a hit. Saying changed when nothing did is a false alarm.",
    },
    steps: [
      { id: "hit8", kind: "number", prompt: `Hit rate with 8 squares: the share of change displays where ${who} answer was changed. Give it as a decimal.`, answer: h, dp: 2, hints: ["Hits divided by the number of change displays.", `${m.hits8} / ${m.changes8}`], working: `${m.hits8} / ${m.changes8} = ${fmt(h)}` },
      { id: "fa8", kind: "number", prompt: "False alarm rate with 8 squares: the share of same displays answered changed. As a decimal.", answer: fa, dp: 2, hints: ["False alarms divided by the number of same displays.", `${m.fas8} / ${m.sames8}`], working: `${m.fas8} / ${m.sames8} = ${fmt(fa)}` },
      {
        id: "k8",
        kind: "number",
        prompt: `K, the estimate of how many squares were held: N x (hit rate - false alarm rate)${single ? "" : " / (1 - false alarm rate)"}, with N = 8.${allFalse ? " With a false alarm rate of 1 this cannot be worked out, and K is taken as 0." : ""}`,
        answer: k,
        dp: 2,
        hints: [`Take the false alarm rate away from the hit rate first, then multiply by 8${single ? "" : ", then divide by 1 minus the false alarm rate"}. Use the fractions, not the rounded rates, to match the table.`, allFalse ? "Every same display was answered changed, so K is 0." : sum],
        working: `${allFalse ? "K" : sum} = ${fmt(k)}${k < 0 ? ". Below zero means guessing, and is read as 0." : ""}. Saying changed every time gives a hit rate and a false alarm rate of 1, so K is 0: guessing earns nothing.${single ? "" : " The last part of the sum is there because all the squares came back, so any one of them could have shown the change."}`,
      },
    ],
  };
}

function kReading(m: Record<string, number>): string {
  if (oldChangeRun(m)) return OLD_NOTE;
  if (m.acc6 === 100 && m.acc8 === 100) return "You got every large display right, so this run cannot show where your limit is.";
  return `Your K is about ${m.k} squares, the average for 6 and 8 squares. That is very rough.`;
}

export const CHANGE: Practical = {
  id: "change-detection",
  kind: "change",
  conditions: CONDITIONS,
  pads: PADS,
  cutoffs: null,
  intro: {
    task: ["Coloured squares flash for half a second, then the screen goes blank.", "Then one square comes back in its old place. Say if its colour is the same or changed.", "Half the time nothing changes. Guess when you are not sure. On a keyboard press S for same or D for changed."],
    size: "Two practice displays, then the ones that count, with 2 to 8 squares in mixed order. About 4 minutes.",
    untimed: "The squares stay until you say you are ready, and the one that comes back stays until you answer.",
  },
  plan,
  summarise,
  sampleRows,
  // k and k2 to k8 are the keys the Lab home and older app builds already read.
  headline: (s) => ({ k: s.measures.k, k2: s.measures.k2, k4: s.measures.k4, k6: s.measures.k6, k8: s.measures.k8 }),
  design: {
    design: {
      q: "You saw every display size yourself. What is this design called?",
      options: ["Independent groups (between participants)", "A case study", "Repeated measures (within participants)", "A questionnaire study"],
      answer: 2,
      why: "The same person answers at every display size, so each person is their own comparison.",
    },
    iv: {
      q: "What did the experimenter change on purpose (the independent variable)?",
      options: ["Whether you said same or changed", "How many squares were on screen: 2, 4, 6 or 8", "How long you looked at the screen", "The size of your screen"],
      answer: 1,
      why: "The number of squares is the planned change. Whether a square changed was mixed in at every size.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["The colours on screen", "How fast you answered", "Your answer, same or changed, scored as right or wrong", "Where the squares were"],
      answer: 2,
      why: "Each answer is right or wrong, and sorted into hits and false alarms, which give K.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "The first display was always up for half a second", ok: true, why: "In the timed version, at every size." },
        { text: "The blank between the displays was always the same length", ok: true, why: "900 ms every time." },
        { text: "Half the displays at each size had a change", ok: true, why: "So always saying changed, or always saying same, could not score well." },
        { text: "Display sizes came in a random, mixed order", ok: true, why: "So practice and tiredness fell on every size equally." },
        { text: "Whether you named the colours in your head", ok: false, why: "Not controlled. Naming colours adds a second kind of memory, and it is worth a line in your discussion." },
        { text: "The brightness and size of your screen", ok: false, why: "Not controlled. It is a limitation, and one reason scores are compared within a person." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "the number of squares", words: ["square*", "item*", "display*", "set size*", "object*", "2", "8", "two", "eight"] },
        { label: "what is measured", words: ["accura*", "correct*", "right", "mistake*", "error*", "detect*", "notic*", "spot*", "memory", "k"] },
        { label: "a direction", words: ["fewer", "less", "lower", "worse", "more", "better", "higher", "drop*", "fall*", "reduce*", "decrease*", "increase*"] },
      ],
      model: "Fewer displays will be answered correctly with 8 squares than with 2 squares.",
      nullModel: "The share answered correctly will be the same with 8 squares and with 2 squares.",
    },
  },
  data: (s) => {
    const m = s.measures;
    const k = s.series?.k ?? [];
    return {
      tables: [
        {
          caption: "Your answers, by number of squares",
          head: ["Squares", "Displays", "Right (%)", "K"],
          rows: s.conditions.map((c, i) => [CD_SIZES[i], c.n, c.mean, k[i] ?? 0]),
          note: oldChangeRun(m) ? OLD_NOTE : `K = N x (hit rate - false alarm rate)${onlyOne(s) ? "" : " / (1 - false alarm rate)"}, shown as 0 when it falls below zero. There are few displays of each size, so every K here is very rough.`,
        },
      ],
      chart: s.usable ? { kind: "line", label: "Squares held (K)", yLabel: "squares held (K)", xLabel: "squares on screen", max: 8, labels: CD_SIZES.map(String), series: [{ name: "You", values: k }] } : null,
      exclusions: ["The two practice displays are never counted.", "Nothing else is left out. There is no time limit on the answer, so no answer is too slow."],
      reading: !s.usable
        ? "Not every display size was finished, so there is too little to work with. Run it again."
        : `${m.drop > 0 ? `You were right on ${m.acc2}% of displays with 2 squares and ${m.acc8}% with 8.` : `More squares did not lower your score (${m.acc2}% right with 2 squares, ${m.acc8}% with 8).`} ${kReading(m)}`,
    };
  },
  classSpec: {
    label: "Right with 2 squares minus right with 8",
    unit: " points",
    dp: 0,
    meaning: "Above zero means more mistakes with 8 squares than with 2.",
    onlyIf: "probe",
    sample: [20, 30, 20, 0, 30, 50, 20, 40, 10, 0, 30, 20, 50, 20, 30, -10, 20, 40, 10, 30, 20, 50, 30, 10],
  },
  stats: (s) => {
    const base = pairedPlan(paired(s));
    const k = kSteps(s);
    return {
      ...base,
      why: `First, K for 8 squares. Then the t test. ${base.why}`,
      dataNote: `${k.own ? "The K table is your own run." : "The K table is a made-up example, because this run has no usable data of your own."} ${base.dataNote}`,
      tables: [k.table, ...base.tables],
      steps: [...k.steps, ...base.steps],
    };
  },
  report: {
    guide: {
      aim: "One or two sentences. What was changed, what was measured, and what you expected.",
      method: "Who took part, the design, the display sizes, how long each display was up, and what was kept the same.",
      results: "Your share right with 2 and with 8 squares, your K, and the t test from the lab group with its df.",
      discussion: "Did your own answers support the hypothesis? What does K say about how much visual memory holds at once? Give one limitation.",
    },
    ivWords: ["square*", "set size*", "display*", "item*", "number of"],
    dvWords: ["accura*", "correct*", "right", "change*", "detect*", "k", "memory", "mistake*"],
    methodWords: [
      { label: "the design", words: ["repeated measures", "within*", "same participant*", "every size", "each participant", "all conditions"] },
      { label: "the displays", words: ["square*", "colour*", "color*", "display*"] },
      { label: "a control", words: ["random*", "mixed", "half", "same time", "half a second", "blank", "practice", "controlled", "equal*", "balanced"] },
    ],
    numbers: (s) => {
      const t = pairedNumbers(paired(s));
      return [
        ...(s.usable
          ? [
              { label: "Right with 2 squares (%)", value: s.measures.acc2, dp: 0 },
              { label: "Right with 8 squares (%)", value: s.measures.acc8, dp: 0 },
              { label: "K", value: s.measures.k, dp: 1 },
            ]
          : []),
        { label: "t", value: t.t, dp: 2 },
        { label: "df", value: t.df, dp: 0 },
      ];
    },
    statWords: ["t", "t test", "t-test", "paired"],
    // The student's own answers, never the made-up lab group.
    supported: (s) => s.usable && s.measures.acc2 >= CHANGE_FLOOR && s.measures.drop >= CHANGE_MARGIN,
    basis: `Counted as supported when your own share right with 8 squares is at least ${CHANGE_MARGIN} points below your share with 2 squares, and you were right on at least ${CHANGE_FLOOR}% with 2 squares, so you were not just guessing. The lab group t is not used for this, because that group is made up.`,
  },
};

/** The version for app builds that can only draw all the squares again at test (up to build 304). Same task otherwise. */
export const CHANGE_WHOLE: Practical = {
  ...CHANGE,
  plan: (seed) => makePlan(seed, false),
  intro: {
    task: ["Coloured squares flash for half a second, then the screen goes blank.", "When the squares come back, say if one square changed colour: same or changed.", CHANGE.intro.task[2]],
    size: CHANGE.intro.size,
    untimed: "The first display stays until you say you are ready, and the second stays until you answer.",
  },
};
