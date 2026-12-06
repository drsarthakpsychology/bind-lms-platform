"use server";

/**
 * Testing Lab on the server. The browser holds the forms and tables but no
 * keys; each step is marked here and only then are the right answers, the
 * reasons and the model paragraph sent back.
 *
 * Step order and the first try (src/lib/testing/gate.ts): a step is marked
 * only once the step before it has been marked for this student, and only
 * the first marked attempt is written to the answer history (tool
 * "testing"). Later tries are marked and shown as practice. When the history
 * cannot be read, every step is open and nothing is held back.
 */
import { currentUser } from "@/lib/games-sims/server/results";
import { loadHistory, recordHistory } from "@/lib/history/server";
import { findProtocol, toolById } from "@/lib/testing/tools";
import { allKeyed, checkFields, convertSheet, scoreSheet, summary } from "@/lib/testing/score";
import { markReport } from "@/lib/testing/rubric";
import { convertPublic, interpretPublic } from "@/lib/testing/split";
import { firstTry, itemsFor, stepOpen, type Book, type CaseStep } from "@/lib/testing/gate";
import { historyItem, isLocked, type ConvertPublic, type InterpretPublic, type InterpretResult, type Locked, type ReportResult, type StepResult } from "@/lib/testing/types";

async function who(): Promise<string | null> {
  const me = await currentUser({ path: "/practice/testing", flag: "osce" });
  return me?.id ?? null;
}

async function read(user: string, items: string[]): Promise<Book> {
  try {
    return await loadHistory(user, "testing", items);
  } catch {
    return { ready: false, map: new Map() };
  }
}

/** Write the first marked attempt only. Returns true when this try is practice. */
async function keepFirst(user: string, book: Book, item: string, correct: boolean): Promise<boolean> {
  if (!firstTry(book, item)) return true;
  try {
    await recordHistory(user, "testing", [{ item, correct }]);
  } catch {
    /* history is best effort: the result still comes back */
  }
  return false;
}

const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** The signed-in student, the case, and its history for one step; or why not. */
type Opened = { user: string; found: NonNullable<ReturnType<typeof findProtocol>>; book: Book; item: string };

async function open(protocolId: string, step: CaseStep): Promise<Opened | Locked | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found) return null;
  const book = await read(user, itemsFor(found.protocol.id, step));
  if (!stepOpen(book, found.protocol.id, step)) return { locked: true };
  return { user, found, book, item: historyItem.step(found.protocol.id, step) };
}

/** Step 1: the "what would you do" checks on administration. */
export async function checkAdministration(toolId: string, answers: Record<string, string>): Promise<StepResult | null> {
  const user = await who();
  const tool = toolById(toolId);
  if (!user || !tool) return null;
  const given = asRecord(answers);
  const rows = tool.checks.map((c) => {
    const g = typeof given[c.id] === "string" ? (given[c.id] as string) : null;
    return { id: c.id, label: c.prompt, given: g, answer: c.options.find((o) => o.id === c.answer)?.text ?? c.answer, ok: g === c.answer, why: c.why };
  });
  const right = rows.filter((r) => r.ok).length;
  const item = historyItem.admin(tool.id);
  const book = await read(user, [item]);
  const passed = right === rows.length;
  return { right, of: rows.length, rows, passed, practice: await keepFirst(user, book, item, passed) };
}

/** Step 2: the item-by-item scoring and totals. */
export async function checkScoring(protocolId: string, given: Record<string, unknown>): Promise<{ result: StepResult; next: ConvertPublic } | null> {
  const s = await open(protocolId, "score");
  if (!s || isLocked(s)) return null;
  const result = checkFields(allKeyed(scoreSheet(s.found.tool, s.found.protocol)), asRecord(given));
  result.practice = await keepFirst(s.user, s.book, s.item, result.passed);
  return { result, next: convertPublic(s.found.tool, s.found.protocol) };
}

/** Step 3: raw score to band, scaled score, percentile or T-score. Open once scoring is marked. */
export async function checkConversion(protocolId: string, given: Record<string, unknown>): Promise<{ result: StepResult; next: InterpretPublic } | Locked | null> {
  const s = await open(protocolId, "convert");
  if (!s || isLocked(s)) return s;
  const result = checkFields(convertSheet(s.found.tool, s.found.protocol).fields, asRecord(given));
  result.practice = await keepFirst(s.user, s.book, s.item, result.passed);
  return { result, next: interpretPublic(s.found.protocol) };
}

/**
 * Coming back to a case: the convert or interpret step, once the step
 * before it has been marked (or the history cannot be read).
 */
export async function loadStep(protocolId: string, step: "convert" | "interpret"): Promise<{ sheet: ConvertPublic | InterpretPublic } | Locked | null> {
  if (step !== "convert" && step !== "interpret") return null;
  const s = await open(protocolId, step);
  if (!s || isLocked(s)) return s;
  return { sheet: step === "convert" ? convertPublic(s.found.tool, s.found.protocol) : interpretPublic(s.found.protocol) };
}

/** Step 4a: the defensible interpretation. Open once the conversion is marked. */
export async function checkInterpretation(protocolId: string, choice: string): Promise<InterpretResult | Locked | null> {
  if (typeof choice !== "string") return null;
  const s = await open(protocolId, "interpret");
  if (!s || isLocked(s)) return s;
  const opts = s.found.protocol.interpret.options;
  const ok = Boolean(opts.find((o) => o.id === choice)?.ok);
  return { ok, picked: choice, rows: opts.map((o) => ({ id: o.id, text: o.text, ok: o.ok, why: o.why })), practice: await keepFirst(s.user, s.book, s.item, ok) };
}

/** Step 4b: the report paragraph, against the rubric. Open once the reading is marked; the model paragraph comes back with the result. */
export async function checkReport(protocolId: string, text: string): Promise<ReportResult | Locked | null> {
  if (typeof text !== "string") return null;
  const s = await open(protocolId, "report");
  if (!s || isLocked(s)) return s;
  const result = markReport(text, s.found.protocol.report, summary(s.found.tool, s.found.protocol));
  return { ...result, practice: await keepFirst(s.user, s.book, s.item, result.passed) };
}
