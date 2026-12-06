"use server";

/**
 * Testing Lab on the server. The browser holds the forms and tables but no
 * keys; each step is marked here and only then are the right answers, the
 * reasons and the model paragraph sent back.
 *
 * Step order and the first try (src/lib/testing/gate.ts):
 * - a step is marked only once the step before it has been marked for this
 *   student: the answer history says so, or the browser sends the signed
 *   pass that came back with that step's result (so a failed history write
 *   never locks the student out);
 * - only the first marked attempt is stored (an insert that does nothing on
 *   conflict, so two submissions at once cannot replace it); later tries
 *   are marked and shown as practice;
 * - when the history cannot be read, every step is open.
 * The browser cannot write "testing" rows itself (SERVER_MARKED in
 * src/lib/history/order.ts).
 */
import { currentUser } from "@/lib/games-sims/server/results";
import { loadHistory, recordFirst } from "@/lib/history/server";
import { sign, verify } from "@/lib/games/token";
import { findProtocol, toolById } from "@/lib/testing/tools";
import { allKeyed, checkFields, convertSheet, scoreSheet, summary } from "@/lib/testing/score";
import { markReport } from "@/lib/testing/rubric";
import { convertPublic, interpretPublic } from "@/lib/testing/split";
import { BEFORE, firstTry, itemsFor, stepOpen, type Book, type CaseStep } from "@/lib/testing/gate";
import { historyItem, isLocked, type ConvertPublic, type InterpretPublic, type InterpretResult, type Locked, type ReportResult, type StepResult } from "@/lib/testing/types";

const PASS_LIFE_MS = 24 * 3600_000;
type Pass = { u: string; p: string; s: CaseStep; t: number };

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
const passFor = (user: string, protocolId: string, step: CaseStep) => sign({ u: user, p: protocolId, s: step, t: Date.now() } satisfies Pass);

function passOk(token: unknown, user: string, protocolId: string, step: CaseStep): boolean {
  if (typeof token !== "string") return false;
  const p = verify<Pass>(token);
  return Boolean(p && p.u === user && p.p === protocolId && p.s === step && typeof p.t === "number" && Date.now() - p.t < PASS_LIFE_MS);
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

type Opened = { user: string; found: NonNullable<ReturnType<typeof findProtocol>>; book: Book; item: string };

/** The signed-in student, the case, and its history for one step; or why not. */
async function open(protocolId: string, step: CaseStep, pass?: unknown): Promise<Opened | Locked | null> {
  const user = await who();
  const found = findProtocol(protocolId);
  if (!user || !found) return null;
  const book = await read(user, itemsFor(found.protocol.id, step));
  if (!stepOpen(book, found.protocol.id, step) && !(step !== "score" && passOk(pass, user, found.protocol.id, BEFORE[step]))) return { locked: true };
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
  const built = safe(() => ({ keys: allKeyed(scoreSheet(s.found.tool, s.found.protocol)), next: convertPublic(s.found.tool, s.found.protocol) }));
  if (!built) return null;
  const result = checkFields(built.keys, asRecord(given));
  result.practice = await keepFirst(s.user, s.book, s.item, result.passed);
  result.pass = passFor(s.user, s.found.protocol.id, "score");
  return { result, next: built.next };
}

/** Step 3: raw score to band, scaled score, percentile or T-score. Open once scoring is marked. */
export async function checkConversion(protocolId: string, given: Record<string, unknown>, pass?: string): Promise<{ result: StepResult; next: InterpretPublic } | Locked | null> {
  const s = await open(protocolId, "convert", pass);
  if (!s || isLocked(s)) return s;
  const keys = safe(() => convertSheet(s.found.tool, s.found.protocol).fields);
  if (!keys) return null;
  const result = checkFields(keys, asRecord(given));
  result.practice = await keepFirst(s.user, s.book, s.item, result.passed);
  result.pass = passFor(s.user, s.found.protocol.id, "convert");
  return { result, next: interpretPublic(s.found.protocol) };
}

/**
 * Coming back to a case: the convert or interpret step, once the step
 * before it has been marked (history or pass), or the history cannot be read.
 */
export async function loadStep(protocolId: string, step: "convert" | "interpret", pass?: string): Promise<{ sheet: ConvertPublic | InterpretPublic } | Locked | null> {
  if (step !== "convert" && step !== "interpret") return null;
  const s = await open(protocolId, step, pass);
  if (!s || isLocked(s)) return s;
  const sheet = safe(() => (step === "convert" ? convertPublic(s.found.tool, s.found.protocol) : interpretPublic(s.found.protocol)));
  return sheet ? { sheet } : null;
}

/** Step 4a: the defensible interpretation. Open once the conversion is marked. */
export async function checkInterpretation(protocolId: string, choice: string, pass?: string): Promise<InterpretResult | Locked | null> {
  if (typeof choice !== "string") return null;
  const s = await open(protocolId, "interpret", pass);
  if (!s || isLocked(s)) return s;
  const opts = s.found.protocol.interpret.options;
  const ok = Boolean(opts.find((o) => o.id === choice)?.ok);
  return {
    ok,
    picked: choice,
    rows: opts.map((o) => ({ id: o.id, text: o.text, ok: o.ok, why: o.why })),
    practice: await keepFirst(s.user, s.book, s.item, ok),
    pass: passFor(s.user, s.found.protocol.id, "interpret"),
  };
}

/** Step 4b: the report paragraph, against the rubric. Open once the reading is marked; the model paragraph comes back with the result. */
export async function checkReport(protocolId: string, text: string, pass?: string): Promise<ReportResult | Locked | null> {
  if (typeof text !== "string") return null;
  const s = await open(protocolId, "report", pass);
  if (!s || isLocked(s)) return s;
  const result = safe(() => markReport(text, s.found.protocol.report, summary(s.found.tool, s.found.protocol)));
  if (!result) return null;
  return { ...result, practice: await keepFirst(s.user, s.book, s.item, result.passed) };
}
