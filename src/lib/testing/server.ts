/**
 * Testing Lab marking, shared by the website's server actions
 * (src/app/(dashboard)/practice/testing/actions.ts) and the app's routes
 * (src/app/api/app/v1/testing/**). Each function takes the signed-in
 * student's id; the caller has already checked who they are and the switch.
 *
 * Step order and the first try (./gate.ts):
 * - a step is marked only once the step before it has been marked for this
 *   student: the answer history says so, or the caller sends the signed
 *   pass that came back with that step's result (so a failed history write
 *   never locks the student out);
 * - only the first marked attempt is stored (an insert that does nothing on
 *   conflict, so two submissions at once cannot replace it); later tries
 *   are marked and shown as practice;
 * - when the history cannot be read, every step is open.
 * Keys, reasons and the model paragraph only leave here with a marked step.
 *
 * Server only: it imports the content.
 */
import { loadHistory, recordFirst } from "@/lib/history/server";
import { sign, verify } from "@/lib/games/token";
import { findProtocol, toolById } from "./tools";
import { allKeyed, checkFields, convertSheet, scoreSheet, summary } from "./score";
import { markReport as rubricMark } from "./rubric";
import { convertPublic, interpretPublic } from "./split";
import { BEFORE, firstTry, itemsFor, stepOpen, type Book, type CaseStep } from "./gate";
import { historyItem, type ConvertPublic, type InterpretPublic, type InterpretResult, type Locked, type ReportResult, type StepResult } from "./types";

const PASS_LIFE_MS = 24 * 3600_000;
/** Marks a token as a Testing Lab step pass, so no other signed payload with the same fields can stand in for one. */
export const PASS_LABEL = "testing-step";
type Pass = { k: typeof PASS_LABEL; u: string; p: string; s: CaseStep; t: number };

const LOCKED: Locked = { locked: true };

async function read(user: string, items: string[]): Promise<Book> {
  try {
    return await loadHistory(user, "testing", items);
  } catch {
    return { ready: false, map: new Map() };
  }
}

/** Store the first marked attempt only. Returns true when this try is practice. */
async function keepFirst(user: string, book: Book, item: string, correct: boolean): Promise<boolean> {
  if (!firstTry(book, item)) return true;
  try {
    return (await recordFirst(user, "testing", item, correct)) === "exists";
  } catch {
    return false;
  }
}

/** Proof, for the next step, that this step was marked for this student. */
export const passFor = (user: string, protocolId: string, step: CaseStep, now = Date.now()) => sign({ k: PASS_LABEL, u: user, p: protocolId, s: step, t: now } satisfies Pass);

export function passOk(token: unknown, user: string, protocolId: string, step: CaseStep, now = Date.now()): boolean {
  if (typeof token !== "string") return false;
  const p = verify<Pass>(token);
  return Boolean(p && p.k === PASS_LABEL && p.u === user && p.p === protocolId && p.s === step && typeof p.t === "number" && now - p.t < PASS_LIFE_MS && p.t <= now + 60_000);
}

const asRecord = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Build a case's sheets; a case whose content does not hold together is simply not available. */
function safe<T>(f: () => T): T | null {
  try {
    return f();
  } catch (e) {
    console.error("Testing Lab case unavailable:", e instanceof Error ? e.message : e);
    return null;
  }
}

type Opened = { found: NonNullable<ReturnType<typeof findProtocol>>; book: Book; item: string };

/** The case and its history for one step; null for an unknown or switched-off case; locked when the step before is not marked. */
async function open(user: string, protocolId: string, step: CaseStep, pass?: unknown): Promise<Opened | Locked | null> {
  const found = findProtocol(protocolId);
  if (!found) return null;
  const book = await read(user, itemsFor(found.protocol.id, step));
  if (!stepOpen(book, found.protocol.id, step) && !(step !== "score" && passOk(pass, user, found.protocol.id, BEFORE[step]))) return LOCKED;
  return { found, book, item: historyItem.step(found.protocol.id, step) };
}

const isOpened = (x: Opened | Locked | null): x is Opened => Boolean(x && "found" in x);

/** Step 1: the "what would you do" checks on administration. */
export async function markAdministration(user: string, toolId: string, answers: unknown): Promise<StepResult | null> {
  const tool = toolById(toolId);
  if (!tool) return null;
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
export async function markScoring(user: string, protocolId: string, given: unknown): Promise<{ result: StepResult; next: ConvertPublic } | null> {
  const s = await open(user, protocolId, "score");
  if (!isOpened(s)) return null;
  const built = safe(() => ({ keys: allKeyed(scoreSheet(s.found.tool, s.found.protocol)), next: convertPublic(s.found.tool, s.found.protocol) }));
  if (!built) return null;
  const result = checkFields(built.keys, asRecord(given));
  result.practice = await keepFirst(user, s.book, s.item, result.passed);
  result.pass = passFor(user, s.found.protocol.id, "score");
  return { result, next: built.next };
}

/** Step 3: raw score to band, scaled score, percentile or T-score. Open once scoring is marked. */
export async function markConversion(user: string, protocolId: string, given: unknown, pass?: unknown): Promise<{ result: StepResult; next: InterpretPublic } | Locked | null> {
  const s = await open(user, protocolId, "convert", pass);
  if (!isOpened(s)) return s;
  const keys = safe(() => convertSheet(s.found.tool, s.found.protocol).fields);
  if (!keys) return null;
  const result = checkFields(keys, asRecord(given));
  result.practice = await keepFirst(user, s.book, s.item, result.passed);
  result.pass = passFor(user, s.found.protocol.id, "convert");
  return { result, next: interpretPublic(s.found.protocol) };
}

/**
 * Coming back to a case: the convert or interpret step, once the step
 * before it has been marked (history or pass), or the history cannot be read.
 */
export async function openStep(user: string, protocolId: string, step: unknown, pass?: unknown): Promise<{ sheet: ConvertPublic | InterpretPublic } | Locked | null> {
  if (step !== "convert" && step !== "interpret") return null;
  const s = await open(user, protocolId, step, pass);
  if (!isOpened(s)) return s;
  const sheet = safe(() => (step === "convert" ? convertPublic(s.found.tool, s.found.protocol) : interpretPublic(s.found.protocol)));
  return sheet ? { sheet } : null;
}

/** Step 4a: the defensible interpretation. Open once the conversion is marked. */
export async function markInterpretation(user: string, protocolId: string, choice: unknown, pass?: unknown): Promise<InterpretResult | Locked | null> {
  if (typeof choice !== "string") return null;
  const s = await open(user, protocolId, "interpret", pass);
  if (!isOpened(s)) return s;
  const opts = s.found.protocol.interpret.options;
  const ok = Boolean(opts.find((o) => o.id === choice)?.ok);
  return {
    ok,
    picked: choice,
    rows: opts.map((o) => ({ id: o.id, text: o.text, ok: o.ok, why: o.why })),
    practice: await keepFirst(user, s.book, s.item, ok),
    pass: passFor(user, s.found.protocol.id, "interpret"),
  };
}

/** Step 4b: the report paragraph, against the rubric. Open once the reading is marked; the model paragraph comes back with the result. */
export async function markReport(user: string, protocolId: string, text: unknown, pass?: unknown): Promise<ReportResult | Locked | null> {
  if (typeof text !== "string") return null;
  const s = await open(user, protocolId, "report", pass);
  if (!isOpened(s)) return s;
  const result = safe(() => rubricMark(text, s.found.protocol.report, summary(s.found.tool, s.found.protocol)));
  if (!result) return null;
  return { ...result, practice: await keepFirst(user, s.book, s.item, result.passed) };
}
