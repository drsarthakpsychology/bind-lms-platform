/**
 * Practical 7: change detection (visual working memory). The trial logic is
 * the older Lab task's, kept as it was: coloured squares in a 6 by 4 grid,
 * up for half a second, a 900 ms blank, then the test display until the
 * answer. Displays of 2, 4, 6 and 8 squares, 6 of each in mixed order, half
 * with one square changed to a colour not already on screen. New here: two
 * practice displays first, never scored, and a ninth colour so a display of
 * 8 squares still has an unused colour for its change.
 *
 * The capacity estimate is K = N x (hit rate - false alarm rate), worked out
 * for each display size. The comparison across the class is the share right
 * with 2 squares minus the share right with 8.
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
const PER_SIZE = 6;
/** One display in six: the smallest drop in the share right that counts as a drop. */
export const CHANGE_MARGIN = 17;

const CONDITIONS = CD_SIZES.map((n) => ({ id: `n${n}`, label: `${n} squares` }));
const PADS: Record<string, Pad> = {
  same: { id: "same", label: "Same", key: "s" },
  changed: { id: "changed", label: "Changed", key: "d" },
};

/** One display: which cells, which colours, and (on a change trial) the new colour. Pure given `rand`. */
export function makeDisplay(size: number, changed: boolean, rand: () => number): Extract<Planned["stim"], { t: "squares" }> {
  const cells = shuffled(Array.from({ length: CD_GRID.cols * CD_GRID.rows }, (_, i) => i), rand).slice(0, size);
  const picked = shuffled(CD_COLOURS, rand).slice(0, size);
  const changeAt = Math.floor(rand() * size);
  const unused = CD_COLOURS.filter((c) => !picked.includes(c));
  const fresh = unused[Math.floor(rand() * unused.length)];
  return { t: "squares", cells, colours: picked.map((c) => c.css), names: picked.map((c) => c.name), changed, changeAt, newColour: fresh.css, newName: fresh.name, studyMs: CD_STUDY_MS, blankMs: CD_BLANK_MS };
}

const trial = (size: number, changed: boolean, p: boolean, rand: () => number): Planned => ({ c: `n${size}`, b: size, p, stim: makeDisplay(size, changed, rand), answer: changed ? "changed" : "same", pads: ["same", "changed"], fore: 500 });

function plan(seed: number): Planned[] {
  const rand = seeded(seed);
  const practice = [trial(2, true, true, rand), trial(4, false, true, rand)];
  const scored: Planned[] = [];
  for (const n of CD_SIZES) for (let k = 0; k < PER_SIZE; k++) scored.push(trial(n, k % 2 === 0, false, rand));
  return [...practice, ...shuffled(scored, rand)];
}

/** One answered display, as stored. */
export function changeRow(t: Planned, said: "same" | "changed"): TrialRow {
  const changed = t.stim.t === "squares" && t.stim.changed;
  const row: TrialRow = { c: t.c, b: t.b, ok: said === t.answer, s: changed ? "change" : "same", r: said };
  if (t.p) row.p = true;
  return row;
}

type SizeCounts = { n: number; changes: number; hits: number; sames: number; fas: number; right: number };

function counts(rows: readonly TrialRow[], size: number): SizeCounts {
  const at = rows.filter((r) => !r.p && r.c === `n${size}`);
  const change = at.filter((r) => r.s === "change");
  const same = at.filter((r) => r.s === "same");
  return { n: at.length, changes: change.length, hits: change.filter((r) => r.r === "changed").length, sames: same.length, fas: same.filter((r) => r.r === "changed").length, right: at.filter((r) => r.ok).length };
}

const rate = (part: number, whole: number) => (whole > 0 ? part / whole : 0);
/** K for one display size, floored at 0 and to one decimal place (as the older task showed it). */
const kOf = (size: number, c: SizeCounts) => Math.max(0, round(size * (rate(c.hits, c.changes) - rate(c.fas, c.sames)), 1));

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const by = CD_SIZES.map((n) => ({ n, c: counts(rows, n) }));
  const usable = by.every(({ c }) => c.n >= 4 && c.changes >= 1 && c.sames >= 1);
  const ks = by.map(({ n, c }) => kOf(n, c));
  const acc = by.map(({ c }) => pct(c.right, c.n));
  const eight = by[by.length - 1].c;
  const measures: Record<string, number> = { k: Math.max(0, ...ks), hits8: eight.hits, changes8: eight.changes, fas8: eight.fas, sames8: eight.sames };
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
  [67, 100],
  [50, 100],
  [83, 100],
  [50, 83],
  [67, 100],
  [33, 83],
  [67, 83],
];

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
const K_EXAMPLE = { hits8: 2, changes8: 3, fas8: 1, sames8: 3 };

/** Working out K for 8 squares, step by step, from the student's own answers (or a labelled example). */
function kSteps(s: RunSummary): { table: Table; steps: StatStep[]; own: boolean } {
  const own = s.usable;
  const m = own ? s.measures : K_EXAMPLE;
  const h = round(rate(m.hits8, m.changes8), 2);
  const fa = round(rate(m.fas8, m.sames8), 2);
  // From the unrounded rates, so it matches K in the data table (which shows it to one place).
  const k = round(8 * (rate(m.hits8, m.changes8) - rate(m.fas8, m.sames8)), 2);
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
        prompt: "K, the estimate of how many squares were held: N x (hit rate - false alarm rate), with N = 8.",
        answer: k,
        dp: 2,
        hints: ["Take the false alarm rate away from the hit rate first, then multiply by 8. Use the fractions, not the rounded rates, to match the table.", `8 x (${m.hits8}/${m.changes8} - ${m.fas8}/${m.sames8})`],
        working: `8 x (${m.hits8}/${m.changes8} - ${m.fas8}/${m.sames8}) = ${fmt(k)}${k < 0 ? ". Below zero means guessing, and is read as 0." : ""}. Saying changed every time gives a hit rate and a false alarm rate of 1, so K is 0: guessing earns nothing.`,
      },
    ],
  };
}

export const CHANGE: Practical = {
  id: "change-detection",
  kind: "change",
  conditions: CONDITIONS,
  pads: PADS,
  cutoffs: null,
  intro: {
    task: ["Coloured squares flash for half a second, then the screen goes blank.", "When the squares come back, say if one square changed colour: same or changed.", "Half the time nothing changes. Guess when you are not sure. On a keyboard press S for same or D for changed."],
    size: "Two practice displays, then the ones that count, with 2 to 8 squares in mixed order. About 4 minutes.",
    untimed: "The first display stays until you say you are ready, and the second stays until you answer.",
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
          note: "K = N x (hit rate - false alarm rate), shown as 0 when it falls below zero.",
        },
      ],
      chart: s.usable ? { kind: "line", label: "Squares held (K)", yLabel: "squares held (K)", xLabel: "squares on screen", max: 8, labels: CD_SIZES.map(String), series: [{ name: "You", values: k }] } : null,
      exclusions: ["The two practice displays are never counted.", "Nothing else is left out. There is no time limit on the answer, so no answer is too slow."],
      reading: !s.usable
        ? "Not every display size was finished, so there is too little to work with. Run it again."
        : m.drop > 0
          ? `You were right on ${m.acc2}% of displays with 2 squares and ${m.acc8}% with 8. Your highest K was ${m.k}.`
          : `More squares did not lower your score (${m.acc2}% right with 2 squares, ${m.acc8}% with 8). Your highest K was ${m.k}.`,
    };
  },
  classSpec: {
    label: "Right with 2 squares minus right with 8",
    unit: " points",
    dp: 0,
    meaning: "Above zero means more mistakes with 8 squares than with 2.",
    sample: [17, 33, 17, 0, 33, 50, 17, 33, 17, 0, 33, 17, 50, 17, 33, -17, 17, 33, 0, 33, 17, 50, 33, 17],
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
      results: "Your share right with 2 and with 8 squares, your highest K, and the t test from the lab group with its df.",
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
              { label: "Highest K", value: s.measures.k, dp: 1 },
            ]
          : []),
        { label: "t", value: t.t, dp: 2 },
        { label: "df", value: t.df, dp: 0 },
      ];
    },
    statWords: ["t", "t test", "t-test", "paired"],
    // The student's own answers, never the made-up lab group.
    supported: (s) => s.usable && s.measures.drop >= CHANGE_MARGIN,
    basis: `Counted as supported when your own share right with 8 squares is at least ${CHANGE_MARGIN} points below your share with 2 squares (one display in six). The lab group t is not used for this, because that group is made up.`,
  },
};
