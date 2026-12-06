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

/**
 * Who may use the Testing Lab: its own switch ("testing_lab", which follows
 * the OSCE switch until the owner sets it; src/lib/flags.ts) and the
 * website page that stands for it (scope and switched-off sections).
 */
export const TESTING_GATE = { path: "/practice/testing", flag: "testing_lab" } as const;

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

export type CaseProgress = { state: "new" | "started" | "done"; firstReport: boolean | null };

const CASE_STEPS: CaseStep[] = ["score", "convert", "interpret", "report"];

/**
 * Where a case stands, from the saved (first) results. Done means every
 * step has been marked at least once, whatever the result; `firstReport`
 * is how the first report attempt was marked (null before one).
 */
export function caseProgress(protocolId: string, saved: (item: string) => { ok: boolean | null } | undefined): CaseProgress {
  const rows = CASE_STEPS.map((s) => saved(historyItem.step(protocolId, s)));
  const report = rows[3];
  const firstReport = report ? report.ok : null;
  if (rows.every(Boolean)) return { state: "done", firstReport };
  return { state: rows.some(Boolean) ? "started" : "new", firstReport };
}
