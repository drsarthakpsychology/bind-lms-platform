/**
 * Testing Lab: shared shapes.
 *
 * Two kinds of type live here:
 * - the authored tool and protocol shapes (server only: they carry the keys);
 * - the public shapes the browser gets (no answers, no "why", no model
 *   paragraph) and the result shapes each check sends back.
 *
 * Browser code may import this file for types only. The content modules
 * (./tools/*), the scorer (./score.ts), the rubric (./rubric.ts) and the
 * split (./split.ts) stay on the server; see keys-client.test.ts.
 */

export const TOOL_IDS = ["phq9", "gad7", "audit", "hamd17", "digit-span", "adaptive", "profile"] as const;
export type ToolId = (typeof TOOL_IDS)[number];

export function isToolId(x: unknown): x is ToolId {
  return typeof x === "string" && (TOOL_IDS as readonly string[]).includes(x);
}

export type Level = 1 | 2 | 3;

export type Choice = { id: string; text: string };

/* ------------------------------------------------------------------ */
/* Authored content (server only)                                      */
/* ------------------------------------------------------------------ */

export type ScriptPart = { title: string; lines: string[] };

/** One "what would you do" check on administration. */
export type AdminCheck = { id: string; prompt: string; options: Choice[]; answer: string; why: string };

/** A choice in the interpret step, with whether it is defensible and why. */
export type InterpretOption = Choice & { ok: boolean; why: string };

export type Client = {
  name: string;
  age: string;
  /** Where the test was given. */
  setting: string;
  /** The referral question, in the referrer's words. */
  referral: string;
  /** What the tester saw during the session. */
  observations: string;
};

/** What a good report paragraph for this protocol must touch. */
export type ReportSpec = {
  /** Words that show the paragraph answers the referral question (any one). */
  referral: string[];
  /** Words that show behaviour seen in the session was used (any one). */
  observed: string[];
  /** A same-day risk step must be named (risk + supervisor or same day). */
  safety?: boolean;
  /** The model paragraph, shown after the student submits. */
  model: string;
};

export type ProtocolBase = {
  id: string;
  title: string;
  level: Level;
  client: Client;
  /** A line about the form itself, shown above the record. */
  intro?: string;
  interpret: { prompt: string; options: InterpretOption[] };
  report: ReportSpec;
};

export type Band = { min: number; max: number; label: string; meaning: string };

/* Rating scales: PHQ-9, GAD-7, AUDIT */

export type RatingItem = { id: string; text: string; options: { label: string; points: number }[] };

export type RatingProtocol = ProtocolBase & {
  /** Index of the option the client chose for each item; null when the item was not asked (skip rule). */
  answers: (number | null)[];
  /** What the client said, for interview forms (AUDIT). Same order as the items. */
  said?: string[];
  /** Marks on the form next to an item (crossed out answers, margin notes). Keyed by item index. */
  marks?: Record<number, string>;
  /** PHQ-9: the not-scored question on how hard life has been, as ticked. */
  difficulty?: string;
  /** A written note anywhere on the form that needs a same-day risk step even if item 9 is 0. */
  riskNote?: boolean;
  /** What the authors worked out by hand. The scorer must reproduce it (score.test.ts). */
  expect: { total: number; band: string; safety?: boolean; auditC?: number };
};

export type RatingTool = {
  kind: "rating";
  items: RatingItem[];
  stem: string;
  bands: Band[];
  /** Extra fields the scorer asks for. */
  extras: ("safety" | "audit-c")[];
  /** Mid-band actions (AUDIT zones). */
  actions?: Record<string, string>;
  protocols: RatingProtocol[];
};

/* Anchor-rated clinician scale: HAM-D 17 */

export type AnchorItem = { id: string; text: string; anchors: { score: number; text: string }[] };

export type AnchorProtocol = ProtocolBase & {
  /** The interview extract for each item, in item order. */
  extract: string[];
  /** The keyed rating for each item. */
  ratings: number[];
  /** Why that anchor, for each item. */
  why: string[];
  expect: { total: number; band: string; safety: boolean };
};

export type AnchorTool = { kind: "anchors"; items: AnchorItem[]; bands: Band[]; protocols: AnchorProtocol[] };

/* Digit span analogue */

export type SpanProtocol = ProtocolBase & {
  ageYears: number;
  /** What the client said for each trial, item by item ([trial 1, trial 2]); null when the trial was not given. */
  forward: [string | null, string | null][];
  backward: [string | null, string | null][];
  expect: { forward: number; backward: number; total: number; longestForward: number; longestBackward: number; scaled: number };
};

export type SpanTool = {
  kind: "span";
  /** The fixed sequences of the practice form: [trial 1, trial 2] per item. */
  forward: [string, string][];
  backward: [string, string][];
  /** Practice norms: mean and SD of the raw total per age band. */
  norms: { band: string; from: number; to: number; mean: number; sd: number }[];
  protocols: SpanProtocol[];
};

/* Adaptive behaviour analogue */

export type AdaptiveItem = { id: string; level: number; text: string };

export type AdaptiveProtocol = ProtocolBase & {
  ageMonths: number;
  /** Lowest and highest year level asked. */
  from: number;
  to: number;
  /** What the informant said for each asked item, and the keyed pass or fail. */
  reports: Record<string, { said: string; pass: boolean; why?: string }>;
  expect: { basal: number; credits: number; socialAgeMonths: number; sq: number; band: string };
};

export type AdaptiveTool = { kind: "adaptive"; items: AdaptiveItem[]; monthsPerItem: number; bands: Band[]; protocols: AdaptiveProtocol[] };

/* T-score profile */

export type ValidityScale = {
  id: string;
  name: string;
  what: string;
  /** "count" scales are raw counts; "t" scales are T-scores. */
  unit: "count" | "t";
  /** From this value up: read with caution. */
  caution: number;
  /** From this value up: the profile cannot be read. Omit when the scale never stops a reading. */
  stop?: number;
};

export type ProfileScale = { id: string; name: string; what: string; mean: number; sd: number };

export type ProfileProtocol = ProtocolBase & {
  validity: Record<string, number>;
  scales: Record<string, number>;
  /** Raw scores to turn into T-scores in the convert step. */
  raw: { scale: string; raw: number }[];
  expect: { readable: "yes" | "caution" | "no"; raised: string[]; t: number[] };
};

export type ProfileTool = { kind: "profile"; validity: ValidityScale[]; scales: ProfileScale[]; raisedAt: number; protocols: ProfileProtocol[] };

export type ToolBody = RatingTool | AnchorTool | SpanTool | AdaptiveTool | ProfileTool;

export type ToolDef = ToolBody & {
  id: ToolId;
  name: string;
  /** One line under the name in the list. */
  short: string;
  /** Shown on the tool page: what this tool is and whether the items are real. */
  source: string;
  script: ScriptPart[];
  checks: AdminCheck[];
};

/* ------------------------------------------------------------------ */
/* What the browser gets                                               */
/* ------------------------------------------------------------------ */

export type FieldInput = { kind: "choice"; options: Choice[] } | { kind: "number"; min: number; max: number; step?: number };

/** One thing the student fills in. */
export type Field = {
  id: string;
  label: string;
  /** What the record shows for this line (the tick, what was said, the trial). */
  shows?: string;
  /** A mark on the form next to it. */
  note?: string;
  input: FieldInput;
};

export type FieldGroup = { title: string; fields: Field[] };

export type NormsTable = {
  title: string;
  /** Practice tables carry the "Practice numbers. Not for real use." line. */
  practice: boolean;
  columns: string[];
  rows: string[][];
  note?: string;
};

export type ProtocolPublic = {
  id: string;
  title: string;
  level: Level;
  client: Client;
  intro?: string;
  /** The filled form, as lines to read, before the fields. */
  record?: { title: string; lines: string[] }[];
  score: FieldGroup[];
  /** The case's content does not hold together (a bad edit): listed, but it cannot be opened. */
  unavailable?: boolean;
};

/** Step 3, sent only once step 2 is marked (its labels carry the keyed total). */
export type ConvertPublic = { tables: NormsTable[]; fields: Field[] };

/** Step 4, sent only once step 3 is marked (its options name bands). */
export type InterpretPublic = { prompt: string; options: Choice[] };

export type ToolPublic = {
  id: ToolId;
  name: string;
  short: string;
  source: string;
  script: ScriptPart[];
  checks: { id: string; prompt: string; options: Choice[] }[];
  protocols: ProtocolPublic[];
};

export type ToolCard = { id: ToolId; name: string; short: string; protocols: { id: string; title: string; level: Level }[] };

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

export type Given = string | number | null;

export type FieldResult = {
  id: string;
  label: string;
  given: Given;
  /** The keyed answer, as a word or number to show. */
  answer: string;
  ok: boolean;
  why?: string;
};

/** `practice`: an earlier attempt was already marked, so this one is not kept. */
/** `pass`: signed proof for the next step that this one was marked (works even if the history write failed). */
export type StepResult = { right: number; of: number; rows: FieldResult[]; passed: boolean; practice?: boolean; pass?: string };

export type InterpretResult = { ok: boolean; picked: string; rows: { id: string; text: string; ok: boolean; why: string }[]; practice?: boolean; pass?: string };

export type RubricLine = { id: string; label: string; ok: boolean; tip: string };

export type ReportResult = { lines: RubricLine[]; met: number; of: number; passed: boolean; model: string; flags: string[]; practice?: boolean };

/** A step that is not open yet for this student. */
export type Locked = { locked: true };
export const isLocked = (x: unknown): x is Locked => Boolean(x && typeof x === "object" && (x as { locked?: unknown }).locked === true);

export type StepId = "admin" | "score" | "convert" | "interpret" | "report";

/** History item ids (answer_history, tool "testing"). */
export const historyItem = {
  admin: (tool: string) => `${tool}:admin`,
  step: (protocol: string, step: Exclude<StepId, "admin">) => `${protocol}:${step}`,
};
