import { PlayError } from "./kit";
import { prepData } from "./cases";
import { pointMarks, type WrittenKind } from "../prep/written";
import { blocks, type Long } from "./routes";

/** Written answers in the sample build: the website's shapes (GET /prep/written...), from the sampled long answers. */
const L = prepData.LONG as Long[];
const title = (s: string) => prepData.SUBJECTS.find((x) => x.id === s)?.title ?? s;
const words = (s: string) => s.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
const card = (kind: WrittenKind, x: (typeof L)[number]) => ({ kind, id: x.id, question: x.question, marks: kind === "short" ? 5 : x.marks, subjectTitle: title(x.subject) });

export function writtenHome(kind: WrittenKind) {
  const subjects = [...new Set(L.map((l) => l.subject))].map((s) => ({ id: s, title: title(s), topics: [...new Set(L.filter((l) => l.subject === s).map((l) => l.topic))].map((t) => ({ id: t, title: words(t) })) }));
  return { v: 1, kind, starters: [], subjects, due: L.slice(0, 1).map((x) => card(kind, x)), mine: L.slice(1, 2).map((x) => ({ ...card(kind, x), tries: 2, at: 1, first: { covered: 2, total: 5, done: true }, last: { covered: 4, total: 5, done: true }, writing: false })) };
}

export function writtenOpen(q: URLSearchParams) {
  const pool = L.filter((x) => x.id !== q.get("not") && (!q.get("subject") || x.subject === q.get("subject")) && (!q.get("topic") || x.topic === q.get("topic")) && (!q.get("marks") || x.marks === Number(q.get("marks"))));
  return { id: pool[0]?.id ?? null };
}

export function writtenQuestion(kind: string, id: string) {
  const x = L.find((l) => l.id === id);
  if (!x) throw new PlayError(404, "not_found", "That could not be found.");
  const short = kind === "short";
  const sections: { heading: string | null; blocks: ReturnType<typeof blocks>; covers: number[] }[] = [];
  for (const b of blocks(x.answer)) {
    if (b.t === "h3") sections.push({ heading: b.text, blocks: [], covers: sections.length < x.keyPoints.length ? [sections.length] : [] });
    else (sections[sections.length - 1] ?? sections[sections.push({ heading: null, blocks: [], covers: [] }) - 1]!).blocks.push(b);
  }
  const marks = short ? 5 : x.marks;
  return { v: 1, item: { kind, shape: short ? "lines" : "long", id: x.id, subject: x.subject, subjectTitle: title(x.subject), topic: x.topic, topicTitle: words(x.topic), question: x.question, marks, plan: x.plan, points: x.keyPoints, pointMarks: pointMarks(marks, x.keyPoints.length), pitfalls: x.pitfalls ?? [], study: null }, minutes: short ? 3 : Math.round(marks * 1.5), sections, tries: [], reviews: [], photoUrls: {} };
}
