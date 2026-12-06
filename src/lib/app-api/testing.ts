import "server-only";
import { z } from "zod";
import { loadHistory } from "@/lib/history/server";
import { caseProgress, TESTING_GATE } from "@/lib/testing/gate";
import { toolById } from "@/lib/testing/tools";
import { toolCards, toolPublic } from "@/lib/testing/split";
import { MAX_CHARS } from "@/lib/testing/rubric";
import { historyItem, type ToolCard, type ToolPublic } from "@/lib/testing/types";
import { ApiFail } from "./respond";

/**
 * The Testing Lab for the app: the website's own content and marking
 * (src/lib/testing/server.ts, the same functions the website's actions
 * call). The tool list and each tool's public sheets carry no keys, reasons
 * or model paragraphs; those come back only with a marked step. Tools that
 * are off (AUDIT) are never listed or served.
 */

export const TESTING_APP_GATE = TESTING_GATE;

/** Where a case or tool stands: "Done" once every step of every case was marked, "Started" once any was. */
export type TestingStatus = "Done" | "Started" | null;

/** GET /testing */
export type TestingHome = { v: 1; tools: (ToolCard & { status: TestingStatus })[] };

/**
 * GET /testing/tools/:id. `marked` is this student's first result per step
 * (history item to right or not), only for this tool's items, so the app
 * can open the steps already done and show Done.
 */
export type TestingTool = { v: 1; tool: ToolPublic; marked: Record<string, boolean | null> };

type Saved = (item: string) => { ok: boolean | null } | undefined;

async function savedFor(userId: string): Promise<Map<string, { ok: boolean | null }>> {
  try {
    return (await loadHistory(userId, "testing")).map;
  } catch {
    return new Map();
  }
}

export function toolStatus(protocols: readonly { id: string }[], saved: Saved): TestingStatus {
  const states = protocols.map((p) => caseProgress(p.id, saved).state);
  if (states.length && states.every((x) => x === "done")) return "Done";
  if (states.some((x) => x !== "new")) return "Started";
  return null;
}

export async function testingHome(userId: string): Promise<TestingHome> {
  const saved = await savedFor(userId);
  const get: Saved = (item) => saved.get(item);
  return { v: 1, tools: toolCards().map((t) => ({ ...t, status: toolStatus(t.protocols, get) })) };
}

export async function testingTool(userId: string, id: string): Promise<TestingTool> {
  const tool = toolById(id);
  if (!tool) throw new ApiFail("not_found");
  const pub = toolPublic(tool);
  const saved = await savedFor(userId);
  const items = [historyItem.admin(tool.id), ...pub.protocols.flatMap((p) => (["score", "convert", "interpret", "report"] as const).map((s) => historyItem.step(p.id, s)))];
  const marked: Record<string, boolean | null> = {};
  for (const i of items) {
    const r = saved.get(i);
    if (r) marked[i] = r.ok;
  }
  return { v: 1, tool: pub, marked };
}

/* Bodies the app sends: small and strict. The server works out the rest. */
const key = z.string().min(1).max(80);
const pass = z.string().min(1).max(2000).optional();
const given = z.record(key, z.union([z.string().max(200), z.number().finite(), z.null()])).refine((o) => Object.keys(o).length <= 200);

export const adminSchema = z.object({ answers: z.record(key, z.string().max(80)).refine((o) => Object.keys(o).length <= 40) });
export const scoreSchema = z.object({ given });
export const convertSchema = z.object({ given, pass });
export const openSchema = z.object({ step: z.enum(["convert", "interpret"]), pass });
export const interpretSchema = z.object({ choice: z.string().min(1).max(80), pass });
export const reportSchema = z.object({ text: z.string().min(1).max(MAX_CHARS), pass });

export const CASE_ACTIONS = ["score", "convert", "open", "interpret", "report"] as const;
export type CaseAction = (typeof CASE_ACTIONS)[number];
export const isCaseAction = (x: unknown): x is CaseAction => (CASE_ACTIONS as readonly unknown[]).includes(x);

/** A null from the marking means an unknown or switched-off case, or one whose content does not hold together. */
export function orNotFound<T>(x: T | null): T {
  if (x === null) throw new ApiFail("not_found");
  return x;
}
