/**
 * Practical 4: serial position, immediate against delayed recall. A short
 * practice list, then four lists of 10 words: two recalled straight away and
 * two after 20 seconds of sums. Order is immediate, delayed, delayed,
 * immediate, so neither condition always comes first or last.
 * Start = first 3 words, middle = the 4 in between, end = last 3.
 */
import type { Planned, Practical, RunMode, RunSummary, TrialRow } from "../practical";
import { WORD_POOL } from "../scoring";
import { between, seeded, shuffled } from "../trials";
import { pairedNumbers, pairedPlan, pct, type PairedOpts } from "./shared";

export const LIST_LEN = 10;
export const DELAY_MS = 20_000;
export const WORD_MS = 1000;
export const WORD_GAP_MS = 300;
const PRACTICE_LEN = 4;
/** One word out of the six end-of-list words across two lists, in percentage points. */
export const SERIAL_MARGIN = 17;
const ORDER = ["immediate", "delayed", "delayed", "immediate"] as const;
const CONDITIONS = [
  { id: "immediate", label: "Straight away" },
  { id: "delayed", label: "After 20 seconds" },
];
const WORDS = [...WORD_POOL, "marble", "bottle", "cotton", "spider", "pocket", "ribbon", "turtle", "walnut"];

function sums(rand: () => number): { text: string; right: boolean }[] {
  return Array.from({ length: 14 }, () => {
    const a = between(3, 9, rand);
    const b = between(3, 9, rand);
    const right = rand() < 0.5;
    return { text: `${a} + ${b} = ${right ? a + b : a + b + (rand() < 0.5 ? 1 : -1) * between(1, 2, rand)}`, right };
  });
}

function plan(seed: number): Planned[] {
  const rand = seeded(seed);
  const words = shuffled(WORDS, rand);
  const list = (c: string, b: number, p: boolean, from: number, len: number): Planned => ({ c, b, p, stim: { t: "list", words: words.slice(from, from + len), delayed: c === "delayed", sums: c === "delayed" ? sums(rand) : [] }, answer: "", pads: [], fore: 0 });
  return [list("immediate", 0, true, 0, PRACTICE_LEN), ...ORDER.map((c, i) => list(c, i + 1, false, PRACTICE_LEN + i * LIST_LEN, LIST_LEN))];
}

/** A list's recall as "1010110011": one digit per position. */
export const positionsToText = (hit: readonly boolean[]): string => hit.map((h) => (h ? "1" : "0")).join("");

function curve(rows: readonly TrialRow[]): number[] {
  const lists = rows.filter((r) => typeof r.s === "string" && r.s.length === LIST_LEN);
  return Array.from({ length: LIST_LEN }, (_, p) => pct(lists.filter((r) => r.s![p] === "1").length, lists.length));
}

const avg = (xs: readonly number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const regions = (c: readonly number[]) => ({ start: avg(c.slice(0, 3)), middle: avg(c.slice(3, -3)), end: avg(c.slice(-3)) });

function summarise(rows: readonly TrialRow[], mode: RunMode): RunSummary {
  const scored = rows.filter((r) => !r.p);
  const of = (id: string) => scored.filter((r) => r.c === id);
  const now = curve(of("immediate"));
  const later = curve(of("delayed"));
  const a = regions(now);
  const b = regions(later);
  const usable = of("immediate").length >= 2 && of("delayed").length >= 2;
  const cond = (id: string, label: string, c: number[]) => ({ id, label, n: of(id).length, kept: of(id).length, errors: 0, tooFast: 0, tooSlow: 0, mean: avg(c), sd: 0 });
  return {
    mode,
    conditions: [cond("immediate", "Straight away", now), cond("delayed", "After 20 seconds", later)],
    measures: { primacy: a.start, middle: a.middle, recency: a.end, primacyDelayed: b.start, middleDelayed: b.middle, recencyDelayed: b.end, recencyDrop: a.end - b.end },
    series: { immediate: now, delayed: later },
    diff: usable ? a.end - b.end : null,
    usable,
  };
}

function sampleRows(seed: number): TrialRow[] {
  const rand = seeded(seed);
  const chance = (delayed: boolean, p: number) => (p < 3 ? (delayed ? 0.65 : 0.7) : p >= LIST_LEN - 3 ? (delayed ? 0.35 : 0.88) : delayed ? 0.33 : 0.38);
  return ORDER.map((c, i) => {
    const hit = Array.from({ length: LIST_LEN }, (_, p) => rand() < chance(c === "delayed", p));
    return { c, b: i + 1, v: hit.filter(Boolean).length, s: positionsToText(hit) };
  });
}

/** Sample participants: [end of list after a delay, end of list straight away], percent recalled. Made up for practice. */
const GROUP: [number, number][] = [
  [33, 83],
  [50, 100],
  [33, 67],
  [17, 83],
  [50, 67],
  [33, 100],
  [50, 50],
];

function paired(s: RunSummary): PairedOpts {
  return {
    first: "After 20 seconds",
    second: "Straight away",
    unit: "%",
    own: s.usable ? { first: s.measures.recencyDelayed, second: s.measures.recency } : null,
    group: GROUP,
    positiveMeans: "more of the last three words recalled straight away than after the delay",
    ifReliable: "In this practice group, the delay cut recall of the last words.",
    ifNot: "That does not show the delay has no effect, only that this small group did not show it clearly.",
  };
}

export const SERIAL: Practical = {
  id: "serial-position",
  kind: "recall",
  conditions: CONDITIONS,
  pads: {},
  cutoffs: null,
  intro: {
    task: ["Words appear one at a time. When the list ends, type every word you remember, in any order.", "After some lists you first check sums for 20 seconds, then recall.", "Do not write anything down while the words are showing."],
    size: "One short practice list, then four lists that count. About 5 minutes.",
    untimed: "You move to the next word when you are ready, and the sums have no countdown.",
  },
  plan,
  summarise,
  sampleRows,
  headline: (s) => ({ primacy: s.measures.primacy, middle: s.measures.middle, recency: s.measures.recency, recencyDelayed: s.measures.recencyDelayed }),
  design: {
    design: {
      q: "You recalled lists both straight away and after a delay. What is this design called?",
      options: ["Independent groups (between participants)", "Matched pairs", "Repeated measures (within participants)", "A case study"],
      answer: 2,
      why: "The same person did both conditions, so memory ability is the same on both sides of the comparison.",
    },
    iv: {
      q: "What did the experimenter change on purpose (the independent variable)?",
      options: ["How many words you recalled", "When you recalled: straight away, or after 20 seconds of sums", "How long the words were", "How fast you typed"],
      answer: 1,
      why: "The delay filled with sums is the only planned difference between the two kinds of list.",
    },
    dv: {
      q: "What was measured (the dependent variable)?",
      options: ["The number of sums you got right", "The time taken to type", "Which words were recalled, by their place in the list", "The length of the delay"],
      answer: 2,
      why: "Recall is scored by position: start, middle and end of the list.",
    },
    controls: {
      q: "Which of these were kept the same or balanced in the run you just did? Pick every one that applies.",
      options: [
        { text: "Every list had the same number of words", ok: true, why: "10 in each scored list." },
        { text: "Every word was shown for the same time", ok: true, why: "One second each, in the timed version." },
        { text: "No word appeared in more than one list", ok: true, why: "So one list could not help with another." },
        { text: "The order of conditions was balanced: straight away, delay, delay, straight away", ok: true, why: "Called counterbalancing. Practice and tiredness fall on both conditions equally." },
        { text: "The memory tricks you used, such as making a story", ok: false, why: "Not controlled. A strategy can change the shape of your curve, and it is worth a line in your discussion." },
        { text: "How familiar each word was to you", ok: false, why: "Not controlled. The words are everyday English nouns, but they will not be equally easy for everyone." },
      ],
    },
    hypothesis: {
      needs: [
        { label: "the delay", words: ["delay*", "straight away", "immediate*", "after", "wait*", "sums", "20 seconds", "later"] },
        { label: "what is measured", words: ["recall*", "remember*", "word*", "recency", "memory", "last"] },
        { label: "a direction", words: ["fewer", "less", "lower", "worse", "more", "better", "higher", "drop*", "fall*", "reduce*", "disappear*", "weaker"] },
      ],
      model: "Fewer of the last three words will be recalled after a 20 second delay than straight away.",
      nullModel: "Recall of the last three words will be the same with and without the delay.",
    },
  },
  data: (s) => {
    const m = s.measures;
    const labels = Array.from({ length: LIST_LEN }, (_, i) => String(i + 1));
    return {
      tables: [
        {
          caption: "Words recalled, by place in the list",
          head: ["Condition", "Lists", "Start (%)", "Middle (%)", "End (%)"],
          rows: [
            ["Straight away", s.conditions[0].n, m.primacy, m.middle, m.recency],
            ["After 20 seconds", s.conditions[1].n, m.primacyDelayed, m.middleDelayed, m.recencyDelayed],
          ],
          note: "Start is the first 3 words, end is the last 3, middle is the 4 in between.",
        },
      ],
      chart: s.series ? { kind: "line", label: "Recall by position", yLabel: "lists in which you recalled the word (%)", xLabel: "place in the list", max: 100, labels, series: [{ name: "Straight away", values: s.series.immediate ?? [] }, { name: "After 20 seconds", values: s.series.delayed ?? [], dashed: true }] } : null,
      exclusions: ["The practice list is never counted.", "A word counts if it is spelled right or is one letter off, so a typing slip does not cost you.", "Words that were not in the list are ignored. Nothing else is left out."],
      reading: !s.usable ? "Not all four lists were finished, so there is too little to work with. Run it again." : m.recencyDrop > 0 ? `You recalled ${m.recency}% of the last three words straight away, and ${m.recencyDelayed}% after the delay.` : `The delay did not lower your recall of the last three words (${m.recency}% straight away, ${m.recencyDelayed}% after the delay).`,
    };
  },
  classSpec: {
    label: "End of list: straight away minus delayed",
    unit: " points",
    dp: 0,
    meaning: "Above zero means the delay cost you words from the end of the list.",
    sample: [50, 33, 67, 17, 50, 33, 0, 50, 67, 33, 50, 17, 83, 33, 50, -17, 33, 67, 50, 17, 33, 50, 67, 33],
  },
  stats: (s) => pairedPlan(paired(s)),
  report: {
    guide: {
      aim: "One or two sentences. What was changed, what was measured, and what you expected.",
      method: "Who took part, the design, the two conditions, the lists and words, and what was kept the same.",
      results: "Your recall of the last three words in each condition, and the t test from the lab group with its df.",
      discussion: "Did your own recall support the hypothesis? What does it say about short-term and long-term memory? Give one limitation.",
    },
    ivWords: ["delay*", "immediate*", "straight away", "sums", "wait*", "20 seconds", "distract*"],
    dvWords: ["recall*", "remember*", "word*", "recency", "memory", "position*"],
    methodWords: [
      { label: "the design", words: ["repeated measures", "within*", "same participant*", "both conditions", "each participant"] },
      { label: "the lists", words: ["list*", "word*"] },
      { label: "a control", words: ["random*", "counterbalanc*", "balanced", "practice", "same number", "same time", "one second", "order", "controlled", "equal*"] },
    ],
    numbers: (s) => {
      const t = pairedNumbers(paired(s));
      return [
        ...(s.usable ? [{ label: "End of list, straight away", value: s.measures.recency, dp: 0 }, { label: "End of list, after the delay", value: s.measures.recencyDelayed, dp: 0 }] : []),
        { label: "t", value: t.t, dp: 2 },
        { label: "df", value: t.df, dp: 0 },
      ];
    },
    statWords: ["t", "t test", "t-test", "paired"],
    // The student's own difference, never the made-up lab group.
    supported: (s) => s.usable && s.measures.recencyDrop >= SERIAL_MARGIN,
    basis: `Counted as supported when you recalled at least ${SERIAL_MARGIN} points more of the last three words straight away than after the delay (one word in six). The lab group t is not used for this, because that group is made up.`,
  },
};
