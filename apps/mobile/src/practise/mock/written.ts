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
  // The sample build has each kind of short answer in turn.
  const shape = !short ? "long" : (["line", "lines", "points"] as const)[L.indexOf(x) % 3]!;
  const marks = shape === "line" ? 2 : short ? 5 : x.marks;
  return { v: 1, item: { kind, shape, id: x.id, subject: x.subject, subjectTitle: title(x.subject), topic: x.topic, topicTitle: words(x.topic), question: x.question, marks, plan: x.plan, points: shape === "line" ? x.keyPoints.slice(0, 2) : x.keyPoints, pointMarks: shape === "points" ? x.keyPoints.map(() => 1) : pointMarks(marks, shape === "line" ? Math.min(2, x.keyPoints.length) : x.keyPoints.length), pitfalls: x.pitfalls ?? [], study: null }, minutes: short ? 3 : Math.round(marks * 1.5), sections, tries: [], reviews: [], photoUrls: {} };
}

/* ---------------------------------------------- the teacher's list */

type Sent = { id: string; student: string; n: number; body: (points: readonly string[]) => string; status: "sent" | "marked"; ticks: number[] | null; comment: string | null };
const fresh = (): Sent[] => [
  { id: "w1", student: "Ananya Shah", n: 0, body: (p) => `${p.slice(0, 2).join(". ")}. I also gave one example from the ward.`, status: "sent", ticks: null, comment: null },
  { id: "w2", student: "Rohan Mehta", n: 1, body: (p) => `${p[0]}. The rest I could not finish.`, status: "sent", ticks: null, comment: null },
];
let sent = fresh();
export const resetSent = () => void (sent = fresh());
const sentAt = "2026-12-22T09:00:00.000Z";
const total = (m: readonly number[], t: readonly number[]) => t.reduce((a, i) => a + (m[i] ?? 0), 0);

export function sentList(show: "sent" | "marked") {
  return { items: sent.filter((r) => r.status === show).map((r) => { const x = L[r.n]!; const m = pointMarks(x.marks, x.keyPoints.length); return { id: r.id, student: r.student, question: x.question, status: r.status, sentAt, score: r.ticks ? `${total(m, r.ticks)} of ${x.marks}` : null }; }) };
}
export function sentOne(id: string) {
  const r = sent.find((q) => q.id === id);
  if (!r) throw new PlayError(404, "not_found", "That could not be found.");
  const x = L[r.n]!;
  return { id, student: r.student, question: x.question, points: x.keyPoints, marks: pointMarks(x.marks, x.keyPoints.length), body: r.body(x.keyPoints), photoUrls: [], ownTicks: r.n ? [0] : [0, 1], status: r.status, ticks: r.ticks, comment: r.comment, sentAt };
}
export function markSent(id: string, b: { ticks?: number[]; comment?: string }) {
  sentOne(id);
  sent = sent.map((r) => (r.id === id ? { ...r, status: "marked", ticks: b.ticks ?? [], comment: b.comment || null } : r));
  return { marked: true };
}
