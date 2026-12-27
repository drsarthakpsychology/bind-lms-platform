import type { DoubtPlace } from "@/api/contract";

/** The app's side of src/lib/doubts/place.ts on the website (same rules, same words). */
export const WRONG_TEXT = "I think this answer is wrong";
const LABEL: Record<DoubtPlace["at"], string> = { notes: "Study notes", quiz: "Question", lecture: "Lecture", case: "Case", medicine: "Medicine" };

/**
 * A steady key for a question that has no id of its own on this screen (a dealt
 * round): the game and a short hash of its words. The website and the app make
 * the same one, so an answered doubt shows on both.
 */
export function questionKey(game: string, text: string): string {
  let h = 5381;
  for (const ch of text.replace(/\s+/g, " ").trim()) h = (Math.imul(h, 33) ^ ch.codePointAt(0)!) >>> 0;
  return `${game}:${h.toString(36)}`;
}

export function placeLine(p: DoubtPlace): string {
  return [LABEL[p.at], p.page, p.part, p.q?.pick ? `you picked "${p.q.pick.length > 40 ? `${p.q.pick.slice(0, 37)}...` : p.q.pick}"` : null].filter(Boolean).join(" · ");
}

export function samePlace(a: DoubtPlace, b: DoubtPlace): boolean {
  if (a.q || b.q) return a.q?.key === b.q?.key;
  return a.path === b.path && (a.part ?? "") === (b.part ?? "");
}

export function askWords(text: string, wrong: boolean): { title: string; body: string } | null {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length < 3) return wrong ? { title: WRONG_TEXT, body: t } : null;
  return t.length > 200 ? { title: `${t.slice(0, 197).replace(/[\uD800-\uDBFF]$/, "")}...`, body: text.trim() } : { title: t, body: "" };
}

/** The website's key for a study self-check question (mcqKey in src/lib/study/test-grade.ts). */
export function studyKey(moduleId: string, q: string): string {
  let h = 2166136261;
  for (let i = 0; i < q.length; i++) h = Math.imul(h ^ q.charCodeAt(i), 16777619);
  return `${moduleId.slice(0, 120)}:${(h >>> 0).toString(36)}`;
}
