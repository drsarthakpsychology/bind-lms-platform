/**
 * Testing Lab step order, from the answer history. Pure.
 *
 * - A step opens once the step before it has been marked for this student.
 *   When the history cannot be read (the table is missing or the read
 *   failed, `ready: false`), every step is open: the lab must work before
 *   the SQL is run.
 * - The first marked attempt at a step stands. Later tries are practice:
 *   they are marked and shown, but not written again.
 */
import { historyItem, type StepId } from "./types";

export type Book = { ready: boolean; map: ReadonlyMap<string, unknown> };
export type CaseStep = Exclude<StepId, "admin">;

/** The step that must be marked before each later one. */
export const BEFORE: Record<Exclude<CaseStep, "score">, CaseStep> = { convert: "score", interpret: "convert", report: "interpret" };

export function stepOpen(book: Book, protocolId: string, step: CaseStep): boolean {
  if (step === "score" || !book.ready) return true;
  return book.map.has(historyItem.step(protocolId, BEFORE[step]));
}

/** True when this attempt is the first marked one (so it is the one to keep). */
export function firstTry(book: Book, item: string): boolean {
  return !book.map.has(item);
}

/** History items to read for one step: the step itself and the one before it. */
export function itemsFor(protocolId: string, step: CaseStep): string[] {
  const own = historyItem.step(protocolId, step);
  return step === "score" ? [own] : [historyItem.step(protocolId, BEFORE[step]), own];
}
