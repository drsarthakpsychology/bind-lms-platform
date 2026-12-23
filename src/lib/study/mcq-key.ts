import type { Mcq } from "./types";

/** Stable key for one MCQ of a test (hash of the question text). */
export function mcqKey(moduleId: string, m: Pick<Mcq, "q">): string {
  let h = 2166136261;
  for (let i = 0; i < m.q.length; i++) h = Math.imul(h ^ m.q.charCodeAt(i), 16777619);
  return `${moduleId.slice(0, 120)}:${(h >>> 0).toString(36)}`;
}
