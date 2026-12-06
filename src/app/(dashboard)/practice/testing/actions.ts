"use server";

/**
 * Testing Lab on the server. The browser holds the forms and tables but no
 * keys; each step is marked here and only then are the right answers, the
 * reasons and the model paragraph sent back. Every marked step is written to
 * the answer history (tool "testing") so the lab shows what is done and a
 * student can come back to it.
 */
import { currentUser } from "@/lib/games-sims/server/results";
import { loadHistory, recordHistory } from "@/lib/history/server";
import { findProtocol, toolById } from "@/lib/testing/tools";
import { allKeyed, checkFields, convertSheet, scoreSheet, summary } from "@/lib/testing/score";
import { markReport } from "@/lib/testing/rubric";
import { convertPublic, interpretPublic } from "@/lib/testing/split";
import { historyItem, type ConvertPublic, type InterpretPublic, type InterpretResult, type ReportResult, type StepResult } from "@/lib/testing/types";

async function who(): Promise<string | null> {
  const me = await currentUser({ path: "/practice/testing", flag: "osce" });
  return me?.id ?? null;
}

async function note(user: string, item: string, correct: boolean) {
  try {
    await recordHistory(user, "testing", [{ item, correct }]);
  } catch {
    /* history is best effort: the result still comes back */
  }
}

const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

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
  const result: StepResult = { right, of: rows.length, rows, passed: right === rows.length };
  await note(user, historyItem.admin(tool.id), result.passed);
  return result;
}

/** Step 2: the item-by-item scoring and totals. */
export async function checkScoring(protocolId: string, given: Record<string, unknown>): Promise<{ result: StepResult; next: ConvertPublic } | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found) return null;
  const result = checkFields(allKeyed(scoreSheet(found.tool, found.protocol)), asRecord(given));
  await note(user, historyItem.step(found.protocol.id, "score"), result.passed);
  return { result, next: convertPublic(found.tool, found.protocol) };
}

/** Step 3: raw score to band, scaled score, percentile or T-score. */
export async function checkConversion(protocolId: string, given: Record<string, unknown>): Promise<{ result: StepResult; next: InterpretPublic } | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found) return null;
  const result = checkFields(convertSheet(found.tool, found.protocol).fields, asRecord(given));
  await note(user, historyItem.step(found.protocol.id, "convert"), result.passed);
  return { result, next: interpretPublic(found.protocol) };
}

/**
 * Coming back to a case: the convert or interpret step, but only once the
 * step before it has been marked for this student (the answer history says
 * so). Without the history table nothing is unlocked from here; the student
 * marks the earlier step again and gets the next one with its result.
 */
export async function loadStep(protocolId: string, step: "convert" | "interpret"): Promise<ConvertPublic | InterpretPublic | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found || (step !== "convert" && step !== "interpret")) return null;
  const before = historyItem.step(found.protocol.id, step === "convert" ? "score" : "convert");
  const book = await loadHistory(user, "testing", [before]);
  if (!book.map.has(before)) return null;
  return step === "convert" ? convertPublic(found.tool, found.protocol) : interpretPublic(found.protocol);
}

/** Step 4a: the defensible interpretation. */
export async function checkInterpretation(protocolId: string, choice: string): Promise<InterpretResult | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found || typeof choice !== "string") return null;
  const opts = found.protocol.interpret.options;
  const picked = opts.find((o) => o.id === choice);
  const result: InterpretResult = { ok: Boolean(picked?.ok), picked: choice, rows: opts.map((o) => ({ id: o.id, text: o.text, ok: o.ok, why: o.why })) };
  await note(user, historyItem.step(found.protocol.id, "interpret"), result.ok);
  return result;
}

/** Step 4b: the report paragraph, against the rubric. The model paragraph comes back with the result. */
export async function checkReport(protocolId: string, text: string): Promise<ReportResult | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found || typeof text !== "string") return null;
  const result = markReport(text, found.protocol.report, summary(found.tool, found.protocol));
  await note(user, historyItem.step(found.protocol.id, "report"), result.passed);
  return result;
}
