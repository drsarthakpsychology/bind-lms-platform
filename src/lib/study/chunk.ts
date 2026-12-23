import { withoutKeywords } from "./keywords";
import { countWords } from "./parse";
import type { Block, Card, Mcq, Section, WidgetKind } from "./types";

/**
 * Splits a section into short parts so students meet one idea at a time.
 *
 * - A new part starts at every sub-heading, at a second activity, and when a
 *   part would grow past about 200 words.
 * - One text for everyone. `:::deeper` (and an old `:::clinician`) is a closed
 *   "Go deeper" line on the part before it, never a part by itself and never
 *   counted in its length. An old `:::student` block is ordinary text.
 * - Every part has one heading. It is lifted out of the blocks, so the screen
 *   prints it once. A part that carries on under an earlier heading is named
 *   after its own box or activity when it has one.
 * - Self-tests (recall, viva, MCQ) are taken out of the reading and handed
 *   back separately, to be started on purpose.
 */
export type Chunk = {
  /** The part's name: its heading, and what Continue calls it. */
  title: string;
  /** Tag written on the heading. */
  tag?: "core" | "extra";
  /** Set when this part carries on under an earlier heading: that heading. */
  under?: string;
  /** True when the name must not be printed as a heading (the section title is already on the page, the activity prints its own title, or the part only carries on). */
  quiet?: boolean;
  blocks: Block[];
  words: number;
};

export type SplitSection = {
  chunks: Chunk[];
  recall: Card[];
  viva: Card[];
  mcq: Mcq[];
  /** For places saved before the parts changed: old part number (from 0) to the part now holding that text. */
  oldParts: number[];
};

const MAX_WORDS = 200;
/** Shorter than this, a run of blocks is only a lead-in and stays with what follows. */
const LEAD_IN = 60;

/** Whether there is something to read without opening a fold. A heading alone does not count. */
function shows(bs: readonly Block[]): boolean {
  return bs.some((b) => (b.t === "h3" ? false : b.t === "view" ? b.view === "student" && shows(b.blocks) : b.t === "box" ? shows(b.blocks) : true));
}

/** Words read without opening a fold. */
function openWords(bs: readonly Block[]): number {
  return bs.reduce((n, b) => n + (b.t === "view" && b.view === "clinician" ? 0 : countWords([b])), 0);
}

function hasWidget(bs: readonly Block[]): boolean {
  return bs.some((b) => b.t === "widget" || (b.t === "box" && hasWidget(b.blocks)));
}

const stripTag = (text: string): { text: string; tag?: "core" | "extra" } => {
  const m = /^(.*?)\s*\[(core|extra)\]\s*$/.exec(text);
  return m ? { text: m[1], tag: m[2] as "core" | "extra" } : { text };
};
/** A name for menus and buttons: the words, without bold and italic marks. */
const plain = (text: string) => withoutKeywords(text).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(?!\s)(.+?)\*/g, "$1");

type Item = { b: Block; from: number };

/**
 * A heading with nothing under it but folds becomes the title of one fold:
 * otherwise it would stand over an empty space.
 */
function tuckHeadings(reading: Item[]): Item[] {
  const out: Item[] = [];
  for (let i = 0; i < reading.length; i++) {
    const { b, from } = reading[i];
    if (b.t === "h3") {
      let j = i + 1;
      while (j < reading.length && reading[j].b.t !== "h3") j++;
      const under = reading.slice(i + 1, j).map((x) => x.b);
      if (under.length && under.every((u) => u.t === "view" && u.view === "clinician")) {
        out.push({ b: { t: "view", view: "clinician", title: plain(stripTag(b.text).text), blocks: under.flatMap((u) => (u.t === "view" ? u.blocks : [])) }, from });
        i = j - 1;
        continue;
      }
    }
    out.push(reading[i]);
  }
  return out;
}

/** What a fold says it holds: its own title, else the name of the first thing in it, else its opening words. */
function foldTitle(blocks: readonly Block[]): string {
  const b = blocks[0];
  if (!b) return "";
  if (b.t === "h3") return plain(stripTag(b.text).text);
  if (b.t === "box" && b.title) return plain(b.title);
  if (b.t === "widget") return plain((b.data as { title?: string }).title ?? ACTIVITY[b.kind] ?? "An activity");
  if (b.t === "table") return plain(b.head.filter((h) => h.trim()).join(", "));
  const text = plain(b.t === "p" ? b.text : b.t === "ul" || b.t === "ol" ? (b.items[0]?.text ?? "") : b.t === "box" ? foldTitle(b.blocks) : b.t === "qa" ? b.q : "");
  // "Ego depletion: the report found ..." names itself.
  const lead = /^([^:.;]{3,60}):\s/.exec(text)?.[1];
  if (lead) return lead;
  const words = text.split(/\s+/);
  return words.length <= 9 ? text.replace(/[.:;,]$/, "") : `${words.slice(0, 8).join(" ").replace(/[.:;,(]+$/, "")} ...`;
}

/** Cuts the reading into runs of blocks. */
function cut(items: Item[]): Item[][] {
  const runs: Item[][] = [];
  let cur: Item[] = [];
  const blocks = () => cur.map((x) => x.b);
  const push = () => {
    if (cur.length) runs.push(cur);
    cur = [];
  };
  /** Cut here, but take along a last heading or a line ending in ":" that introduces what comes next. */
  const pushKeepingLeadIn = () => {
    const carry: Item[] = [];
    while (cur.length > 1) {
      const last = cur[cur.length - 1].b;
      if (last.t === "h3" || (last.t === "p" && /:\W*$/.test(last.text))) carry.unshift(cur.pop()!);
      else break;
    }
    push();
    cur = carry;
  };
  for (const it of items) {
    const { b } = it;
    if (b.t === "h3") {
      // A short lead-in (a sentence or two) stays with the first sub-heading,
      // so a phone screen is never just one line.
      if (openWords(blocks()) >= LEAD_IN) push();
    } else if (cur.length && !(b.t === "view" && b.view === "clinician")) {
      const have = openWords(blocks());
      const tooLong = have > LEAD_IN && have + openWords([b]) > MAX_WORDS;
      const secondActivity = b.t === "widget" && hasWidget(blocks());
      if (tooLong || secondActivity) pushKeepingLeadIn();
    }
    cur.push(it);
  }
  push();
  return runs;
}

/** Joins a run with nothing but folds to its neighbour. */
function joinEmpty(runs: Item[][]): Item[][] {
  const out: Item[][] = [];
  for (const r of runs) {
    const prev = out[out.length - 1];
    if (prev && !(shows(r.map((x) => x.b)) && shows(prev.map((x) => x.b)))) prev.push(...r);
    else out.push([...r]);
  }
  return out;
}

/** What Continue calls an activity that has no title of its own. */
const ACTIVITY: Partial<Record<WidgetKind, string>> = {
  guess: "Make a guess",
  decide: "What would you do?",
  sort: "Sort them",
  build: "Does it meet the rule?",
  reveal: "Think first, then check",
  timeline: "Put them in order",
  moodline: "Read the mood chart",
  figure: "See the picture",
  thoughtrecord: "Fill in a thought record",
};

/** Names a run and lifts its heading out of the blocks. */
function name(run: Item[], sectionTitle: string, first: boolean, heading: string): Chunk {
  let blocks = run.map((x) => x.b);
  const words = countWords(blocks);
  const head = blocks[0];
  if (head.t === "h3" && blocks.length > 1) {
    const { text, tag } = stripTag(head.text);
    blocks = blocks.slice(1);
    return { title: plain(text), ...(tag ? { tag } : {}), blocks, words };
  }
  if (first) return { title: sectionTitle, quiet: true, blocks, words };
  // Carries on under an earlier heading. Its own box or activity names it.
  const under = { under: heading };
  if (head.t === "box" && head.title) return { title: plain(head.title), ...under, blocks: [{ ...head, title: undefined }, ...blocks.slice(1)], words };
  const own = head.t === "qa" ? head.q : head.t === "widget" ? ((head.data as { title?: string }).title ?? ACTIVITY[head.kind]) : undefined;
  return { title: own ? plain(own) : `${heading}, continued`, ...under, quiet: true, blocks, words };
}

// A letter counts only at the start or after a sentence has ended, so "vitamin D. deficiency" is left alone.
const CRITERION = /(?:^|(?<=[.;:!?)*])\s)([A-H])\.\s+(?=\S)/g;
/** "A. ... B. ... C. ..." run into one paragraph becomes one paragraph for each letter. */
export function splitCriteria(text: string): string[] | null {
  if (!/^A\.\s+\S/.test(text)) return null;
  const starts: number[] = [];
  let want = "A";
  for (const m of text.matchAll(CRITERION)) {
    if (m[1] !== want) continue;
    starts.push(m.index + (/^\s/.test(m[0]) ? 1 : 0));
    want = String.fromCharCode(want.charCodeAt(0) + 1);
  }
  if (starts.length < 2) return null;
  return starts.map((at, i) => text.slice(at, starts[i + 1]).trim().replace(/^([A-H])\.\s+/, "**$1.** "));
}

/** Small layout repairs, made after the cutting so they never move a part. */
function present(bs: Block[]): Block[] {
  return bs.flatMap((b): Block[] => {
    if (b.t === "p") return splitCriteria(b.text)?.map((text) => ({ t: "p" as const, text })) ?? [b];
    if (b.t === "view" && b.view === "student") return present(b.blocks);
    if (b.t === "view") {
      const title = b.title ?? foldTitle(b.blocks);
      // The title is on the closed line, so the same words are not a heading inside as well.
      const inside = b.blocks[0]?.t === "h3" && !b.title ? b.blocks.slice(1) : b.blocks;
      return [{ ...b, title, blocks: present(inside) }];
    }
    if (b.t === "box" || b.t === "qa") return [{ ...b, blocks: present(b.blocks) }];
    return [b];
  });
}

/**
 * How parts were cut before 23 December 2026: the first reading block of each
 * old part. Kept only to open a place saved under the old numbers on the same
 * text. Do not change it.
 */
export function oldPartStarts(reading: readonly Block[]): number[] {
  const starts: number[] = [];
  let cur: Block[] = [];
  let at = 0;
  const push = () => {
    if (cur.length) starts.push(at);
    cur = [];
  };
  reading.forEach((b, i) => {
    if (b.t === "h3") {
      if (!(cur.length && countWords(cur) < 60)) push();
    } else if (cur.length && countWords(cur) + countWords([b]) > 200 && countWords(cur) > 60) push();
    if (!cur.length) at = i;
    cur.push(b);
  });
  push();
  return starts;
}

export function splitSection(s: Section): SplitSection {
  const recall: Card[] = [];
  const viva: Card[] = [];
  const mcq: Mcq[] = [];
  const reading: Block[] = [];
  for (const b of s.blocks) {
    if (b.t === "recall") recall.push(...b.items);
    else if (b.t === "viva") viva.push(...b.items);
    else if (b.t === "mcq") mcq.push(...b.items);
    else reading.push(b);
  }

  // An old `:::student` block is ordinary text; its blocks keep the place they came from.
  const items = reading.flatMap((b, from): Item[] => (b.t === "view" && b.view === "student" ? b.blocks.map((x) => ({ b: x, from })) : [{ b, from }]));
  const runs = joinEmpty(cut(tuckHeadings(items)));
  let heading = s.title;
  const chunks = runs.map((run, i) => {
    const c = name(run, s.title, i === 0, heading);
    for (const { b } of run) if (b.t === "h3") heading = plain(stripTag(b.text).text);
    return { ...c, blocks: present(c.blocks) };
  });

  const partOf = (block: number) => {
    let k = 0;
    while (k + 1 < runs.length && runs[k + 1][0].from <= block && !runs[k].some((x) => x.from === block)) k++;
    return k;
  };
  const oldParts = oldPartStarts(reading).map((at) => partOf(reading[at].t === "h3" && at + 1 < reading.length ? at + 1 : at));
  return { chunks, recall, viva, mcq, oldParts };
}
