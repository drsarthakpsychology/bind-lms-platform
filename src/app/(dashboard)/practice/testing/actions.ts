"use server";

/**
 * Testing Lab on the server. The browser holds the forms and tables but no
 * keys; each step is marked here and only then are the right answers, the
 * reasons and the model paragraph sent back.
 *
 * The marking, the step order and the first-try rule live in
 * src/lib/testing/server.ts, shared with the app's routes
 * (src/app/api/app/v1/testing). These actions only add who is asking and
 * the Testing Lab switch ("testing_lab").
 * The browser cannot write "testing" rows itself (SERVER_MARKED in
 * src/lib/history/order.ts).
 */
import { currentUser } from "@/lib/games-sims/server/results";
import { TESTING_GATE } from "@/lib/testing/gate";
import { markAdministration, markConversion, markInterpretation, markReport, markScoring, openStep } from "@/lib/testing/server";
import type { ConvertPublic, InterpretPublic, InterpretResult, Locked, ReportResult, StepResult } from "@/lib/testing/types";

async function who(): Promise<string | null> {
  const me = await currentUser(TESTING_GATE);
  return me?.id ?? null;
}

/** Step 1: the "what would you do" checks on administration. */
export async function checkAdministration(toolId: string, answers: Record<string, string>): Promise<StepResult | null> {
  const user = await who();
  return user ? markAdministration(user, toolId, answers) : null;
}

/** Step 2: the item-by-item scoring and totals. */
export async function checkScoring(protocolId: string, given: Record<string, unknown>): Promise<{ result: StepResult; next: ConvertPublic } | null> {
  const user = await who();
  return user ? markScoring(user, protocolId, given) : null;
}

/** Step 3: raw score to band, scaled score, percentile or T-score. Open once scoring is marked. */
export async function checkConversion(protocolId: string, given: Record<string, unknown>, pass?: string): Promise<{ result: StepResult; next: InterpretPublic } | Locked | null> {
  const user = await who();
  return user ? markConversion(user, protocolId, given, pass) : null;
}

/** Coming back to a case: the convert or interpret step, once the step before it has been marked. */
export async function loadStep(protocolId: string, step: "convert" | "interpret", pass?: string): Promise<{ sheet: ConvertPublic | InterpretPublic } | Locked | null> {
  const user = await who();
  return user ? openStep(user, protocolId, step, pass) : null;
}

/** Step 4a: the defensible interpretation. Open once the conversion is marked. */
export async function checkInterpretation(protocolId: string, choice: string, pass?: string): Promise<InterpretResult | Locked | null> {
  const user = await who();
  return user ? markInterpretation(user, protocolId, choice, pass) : null;
}

/** Step 4b: the report paragraph, against the rubric. Open once the reading is marked. */
export async function checkReport(protocolId: string, text: string, pass?: string): Promise<ReportResult | Locked | null> {
  const user = await who();
  return user ? markReport(user, protocolId, text, pass) : null;
}
