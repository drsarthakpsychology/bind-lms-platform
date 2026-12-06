/**
 * The Testing Lab's shapes, as the server sends them (src/lib/testing/types.ts,
 * the public half, and src/lib/app-api/testing.ts). The app never gets a key,
 * a reason or a model paragraph before the step that marks it.
 */

export type Level = 1 | 2 | 3;
export type Choice = { id: string; text: string };
export type ScriptPart = { title: string; lines: string[] };
export type Client = { name: string; age: string; setting: string; referral: string; observations: string };

export type FieldInput = { kind: "choice"; options: Choice[] } | { kind: "number"; min: number; max: number; step?: number };
export type Field = { id: string; label: string; shows?: string; note?: string; input: FieldInput };
export type FieldGroup = { title: string; fields: Field[] };
export type NormsTable = { title: string; practice: boolean; columns: string[]; rows: string[][]; note?: string };

export type ProtocolPublic = { id: string; title: string; level: Level; client: Client; intro?: string; record?: { title: string; lines: string[] }[]; score: FieldGroup[]; unavailable?: boolean };
export type ConvertPublic = { tables: NormsTable[]; fields: Field[] };
export type InterpretPublic = { prompt: string; options: Choice[] };

export type ToolPublic = { id: string; name: string; short: string; source: string; script: ScriptPart[]; checks: { id: string; prompt: string; options: Choice[] }[]; protocols: ProtocolPublic[] };
export type ToolCard = { id: string; name: string; short: string; protocols: { id: string; title: string; level: Level }[] };

export type Given = string | number | null;
export type FieldResult = { id: string; label: string; given: Given; answer: string; ok: boolean; why?: string };
export type StepResult = { right: number; of: number; rows: FieldResult[]; passed: boolean; practice?: boolean; pass?: string };
export type InterpretResult = { ok: boolean; picked: string; rows: { id: string; text: string; ok: boolean; why: string }[]; practice?: boolean; pass?: string };
export type RubricLine = { id: string; label: string; ok: boolean; tip: string };
export type ReportResult = { lines: RubricLine[]; met: number; of: number; passed: boolean; model: string; flags: string[]; practice?: boolean };
export type Locked = { locked: true };
export const isLocked = (x: unknown): x is Locked => Boolean(x && typeof x === "object" && (x as { locked?: unknown }).locked === true);

export type TestingStatus = "Done" | "Started" | null;
/** GET /testing */
export type TestingHome = { v: 1; tools: (ToolCard & { status: TestingStatus })[] };
/** GET /testing/tools/:id. `marked`: this student's first result per step, by history item. */
export type TestingTool = { v: 1; tool: ToolPublic; marked: Record<string, boolean | null> };

export type CaseStep = "score" | "convert" | "interpret" | "report";
export const CASE_STEPS: readonly CaseStep[] = ["score", "convert", "interpret", "report"];

/** History item ids, as the server writes them (tool "testing"). */
export const item = {
  admin: (tool: string) => `${tool}:admin`,
  step: (protocol: string, step: CaseStep) => `${protocol}:${step}`,
};

/** Where a case stands from the first results: Done once every step was marked, whatever the result. Same rule as the website. */
export function caseState(id: string, marked: Record<string, boolean | null>): { state: "new" | "started" | "done"; firstReport: boolean | null } {
  const has = CASE_STEPS.map((s) => item.step(id, s) in marked);
  const r = item.step(id, "report");
  const firstReport = r in marked ? (marked[r] ?? null) : null;
  if (has.every(Boolean)) return { state: "done", firstReport };
  return { state: has.some(Boolean) ? "started" : "new", firstReport };
}

export const LEVEL: Record<Level, string> = { 1: "Starter", 2: "Tricky", 3: "Hard" };
