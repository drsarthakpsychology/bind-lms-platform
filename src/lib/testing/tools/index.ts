/**
 * Every Testing Lab tool, in the order the list shows them. Server only:
 * these modules hold the answer keys.
 */
import type { ToolDef, ToolId } from "../types";
import { PHQ9 } from "./phq9";
import { GAD7 } from "./gad7";
import { AUDIT } from "./audit";
import { HAMD17 } from "./hamd17";
import { DIGIT_SPAN } from "./digit-span";
import { ADAPTIVE } from "./adaptive";
import { PROFILE } from "./profile";

/**
 * `enabled: false` keeps a tool's content (and its tests) but hides it from
 * students: the list, the tool page and every action refuse it.
 * AUDIT is off until the owner has the World Health Organization's
 * permission for use in a paid course (see audit.ts).
 */
const LIST: readonly { tool: ToolDef; enabled: boolean }[] = [
  { tool: PHQ9, enabled: true },
  { tool: GAD7, enabled: true },
  { tool: AUDIT, enabled: false },
  { tool: HAMD17, enabled: true },
  { tool: DIGIT_SPAN, enabled: true },
  { tool: ADAPTIVE, enabled: true },
  { tool: PROFILE, enabled: true },
];

/** Every tool, on or off (content checks and tests). */
export const ALL_TOOLS: readonly ToolDef[] = LIST.map((x) => x.tool);

/** The tools students can open. */
export const TOOLS: readonly ToolDef[] = LIST.filter((x) => x.enabled).map((x) => x.tool);

export const isEnabled = (id: unknown): boolean => LIST.some((x) => x.enabled && x.tool.id === id);

type Opts = { includeOff?: boolean };

export function toolById(id: unknown, opts: Opts = {}): ToolDef | null {
  return (opts.includeOff ? ALL_TOOLS : TOOLS).find((t) => t.id === id) ?? null;
}

export type AnyProtocol = ToolDef["protocols"][number];

export function findProtocol(id: unknown, opts: Opts = {}): { tool: ToolDef; protocol: AnyProtocol } | null {
  if (typeof id !== "string" || id.length > 60) return null;
  for (const tool of opts.includeOff ? ALL_TOOLS : TOOLS) {
    const protocol = (tool.protocols as readonly AnyProtocol[]).find((p) => p.id === id);
    if (protocol) return { tool, protocol };
  }
  return null;
}

export const toolIds = (): ToolId[] => TOOLS.map((t) => t.id);
