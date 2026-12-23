import "server-only";
/**
 * Every question a student can answer in writing, in one shape for the
 * website and the app.
 *
 * Long answers: the 10, 15 and 20 mark questions. (A 5 mark one still opens
 * as a long answer from an old link or an old draft.)
 *
 * Short answers are a mix of three, all from what we already have:
 *   lines   3 to 5 lines: the 5 mark questions
 *   line    one line: Study questions with a written short answer, and word meanings
 *   points  5 key points as a list, for a bigger question
 */
import { GLOSSARY, GLOSSARY_IDS } from "@/lib/study/glossary";
import type { Block } from "@/lib/study/types";
import { SUBJECT_TITLE } from "./catalog";
import { checkPoints, isJudged, wordsOf } from "./key-words";
import { headingsOf, type LongItem } from "./long";
import { longSubjects, longTopicsFor } from "./long-server";
import type { PrepVisual, Subject } from "./types";
import { placeVisuals } from "./visual";
import { pointMarks, type WrittenKind } from "./written";

export type Shape = "long" | "lines" | "line" | "points";
export type AnswerSection = { heading: string | null; blocks: Block[]; visuals: PrepVisual[]; /** The key points this part explains, so it can open on what the student missed. */ covers: number[] };

export type WrittenItem = {
  kind: WrittenKind;
  shape: Shape;
  id: string;
  subject: Subject | null;
  subjectTitle: string;
  topic: string;
  topicTitle: string;
  question: string;
  marks: number;
  plan: string[];
  points: string[];
  /** Marks for each point, in order. */
  pointMarks: number[];
  pitfalls: string[];
  study: { href: string; label: string } | null;
};
type Entry = { item: WrittenItem; blocks: Block[]; visuals: PrepVisual[] };

const plainText = (s: string) => s.replace(/\*\*|`/g, "").replace(/\*(?!\s)(.+?)\*/g, "$1").trim();
const SHORT_HEADING = /^(short answer|in one line|the answer in one line)$/i;

/** The written short answer of a Study question: the paragraph under its "Short answer" heading. */
export function shortParagraph(blocks: readonly Block[]): string | null {
  for (let i = 0; i < blocks.length - 1; i++) {
    const b = blocks[i];
    const next = blocks[i + 1];
    if (b.t === "h3" && SHORT_HEADING.test(plainText(b.text)) && next.t === "p") return next.text;
  }
  return null;
}

/** A one line answer with two parts as two points of one mark, so half an answer gets half the marks. */
export function twoParts(said: string): string[] {
  const words = (s: string) => wordsOf(s).length;
  let bits = said.split(/(?<=[.?!])(?<!\b(?:Dr|Mr|Mrs|Ms|St|vs|etc|eg|ie|e\.g|i\.e)\.)\s+(?=["\p{Lu}\d])/u);
  if (bits.length < 2) bits = said.split(/(?<=;)\s+/).map((b, i) => (i ? b.replace(/^./, (c) => c.toUpperCase()) : b));
  // "Yes." or "Rarely." belongs with what follows it.
  bits = bits.reduceRight<string[]>((out, b) => (words(b) < 4 && out.length ? [`${b} ${out[0]}`, ...out.slice(1)] : [b, ...out]), []);
  if (bits.length > 1 && words(bits[bits.length - 1]) < 4) bits = [...bits.slice(0, -2), bits.slice(-2).join(" ")];
  if (bits.length < 2) return [said];
  // Cut where the two halves are closest in length.
  const cut = bits.map((_, i) => i).slice(1).reduce((a, b) => (Math.abs(words(bits.slice(0, b).join(" ")) - words(bits.slice(b).join(" "))) < Math.abs(words(bits.slice(0, a).join(" ")) - words(bits.slice(a).join(" "))) ? b : a));
  return [bits.slice(0, cut), bits.slice(cut)].map((x) => x.join(" ").replace(/;$/, "."));
}

function fromLong(x: LongItem, kind: WrittenKind, shape: Shape, over: Partial<WrittenItem> = {}): WrittenItem {
  const marks = over.marks ?? x.marks;
  const points = over.points ?? x.keyPoints.map(plainText);
  return {
    kind,
    shape,
    id: x.id,
    subject: x.subject,
    subjectTitle: SUBJECT_TITLE[x.subject],
    topic: x.topic,
    topicTitle: x.topicTitle,
    question: x.question,
    marks,
    plan: x.plan.map(plainText),
    points,
    pointMarks: shape === "points" ? points.map(() => 1) : pointMarks(marks, points.length, points.flatMap((p, i) => (isJudged(p) ? [i] : []))),
    pitfalls: (x.pitfalls ?? []).map(plainText),
    study: x.studyHref ? { href: x.studyHref, label: x.studyTitle ? `Read it in Study: ${x.studyTitle}` : "Learn this in Study" } : null,
    ...over,
  };
}

let cache: Record<WrittenKind, Map<string, Entry>> | null = null;

function build() {
  if (cache) return cache;
  const long = new Map<string, Entry>();
  const short = new Map<string, Entry>();
  for (const s of longSubjects())
    for (const t of longTopicsFor(s.subject))
      for (const x of t.items) {
        if (long.has(x.id)) continue;
        long.set(x.id, { item: fromLong(x, "long", "long"), blocks: x.blocks, visuals: x.visuals ?? [] });
        const said = shortParagraph(x.blocks);
        if (said) {
          short.set(x.id, { item: fromLong(x, "short", "line", { marks: 2, points: twoParts(plainText(said)), plan: [], pitfalls: [] }), blocks: [{ t: "p", text: said }], visuals: [] });
        } else if (x.source === "prep" && x.marks === 5) {
          short.set(x.id, { item: fromLong(x, "short", "lines"), blocks: x.blocks, visuals: x.visuals ?? [] });
        } else if (x.source === "prep" && x.keyPoints.length >= 5) {
          const points = x.keyPoints.slice(0, 8).map(plainText);
          short.set(x.id, { item: fromLong(x, "short", "points", { marks: 5, points, plan: [] }), blocks: [{ t: "ul", items: points.map((text) => ({ text })) }], visuals: [] });
        }
      }
  for (const id of GLOSSARY_IDS) {
    const g = GLOSSARY[id];
    const blocks: Block[] = [{ t: "p", text: g.means }, { t: "p", text: g.why }, ...(g.mixup ? [{ t: "p", text: `**Do not mix it up with:** ${g.mixup}` } satisfies Block] : [])];
    short.set(`w-${id}`, {
      item: { kind: "short", shape: "line", id: `w-${id}`, subject: null, subjectTitle: "Clinical words", topic: "words", topicTitle: "Clinical words", question: `What does "${g.term}" mean?`, marks: 2, plan: [], points: twoParts(plainText(g.means)), pointMarks: pointMarks(2, twoParts(plainText(g.means)).length), pitfalls: [], study: null },
      blocks,
      visuals: [],
    });
  }
  cache = { long, short };
  return cache;
}

export const writtenItem = (kind: WrittenKind, id: string): WrittenItem | null => build()[kind].get(id)?.item ?? null;

/** Our full answer by heading, each part with the key points it explains. */
export function answerSections(kind: WrittenKind, id: string): AnswerSection[] {
  const e = build()[kind].get(id);
  if (!e) return [];
  const out: AnswerSection[] = [{ heading: null, blocks: [], visuals: [], covers: [] }];
  for (const b of e.blocks) {
    if (b.t === "h3") out.push({ heading: plainText(b.text), blocks: [], visuals: [], covers: [] });
    else out[out.length - 1].blocks.push(b);
  }
  placeVisuals(headingsOf(e.blocks), e.visuals).forEach((h, i) => (out[h + 1] ?? out[out.length - 1]).visuals.push(e.visuals[i]));
  // Each point belongs to the part that holds most of its words.
  const seen = out.map((s) => checkPoints(e.item.points, `${s.heading ?? ""} ${JSON.stringify(s.blocks)}`));
  e.item.points.forEach((_, p) => {
    let best = -1;
    let share = 0;
    seen.forEach((r, s) => {
      const v = r[p].found.length / Math.max(1, r[p].found.length + r[p].missing.length);
      if (v > share) [best, share] = [s, v];
    });
    if (best >= 0) out[best].covers.push(p);
  });
  return out.filter((s) => s.blocks.length || s.visuals.length);
}

/* -------------------------------------------------------------- picking */

export type PickFilter = { subject?: string; topic?: string; /** Long answers: 10, 15 or 20. */ marks?: number; /** Short answers. */ shape?: Shape };

export function writtenPool(kind: WrittenKind, f: PickFilter = {}): WrittenItem[] {
  return [...build()[kind].values()].flatMap(({ item: x }) =>
    (kind === "short" || x.marks > 5) && (!f.subject || (x.subject ?? "words") === f.subject) && (!f.topic || x.topic === f.topic) && (!f.marks || kind === "short" || x.marks === f.marks) && (!f.shape || kind === "long" || x.shape === f.shape) ? [x] : [],
  );
}

export type PickerSubject = { id: string; title: string; topics: { id: string; title: string }[] };

/** Subjects and their topics that have a question of this kind, for the picker. */
export function pickerSubjects(kind: WrittenKind): PickerSubject[] {
  const by = new Map<string, PickerSubject>();
  for (const x of writtenPool(kind)) {
    const id = x.subject ?? "words";
    const s = by.get(id) ?? { id, title: x.subjectTitle, topics: [] };
    if (!s.topics.some((t) => t.id === x.topic)) s.topics.push({ id: x.topic, title: x.topicTitle });
    by.set(id, s);
  }
  return [...by.values()];
}

export type WrittenCard = { kind: WrittenKind; id: string; question: string; marks: number; subjectTitle: string };
export const writtenCards = (list: readonly { kind: WrittenKind; item: string }[]): WrittenCard[] =>
  list.flatMap(({ kind, item }) => {
    const x = writtenItem(kind, item);
    return x ? [{ kind, id: x.id, question: x.question, marks: x.marks, subjectTitle: x.subjectTitle }] : [];
  });

/** The minutes an exam gives a question of this size. */
export const minutesFor = (x: Pick<WrittenItem, "kind" | "marks">): number => (x.kind === "short" ? 3 : Math.round(x.marks * 1.5));
