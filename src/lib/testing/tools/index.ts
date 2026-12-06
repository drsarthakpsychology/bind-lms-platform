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

export const TOOLS: readonly ToolDef[] = [PHQ9, GAD7, AUDIT, HAMD17, DIGIT_SPAN, ADAPTIVE, PROFILE];

export function toolById(id: unknown): ToolDef | null {
  return TOOLS.find((t) => t.id === id) ?? null;
}

export type AnyProtocol = ToolDef["protocols"][number];

export function findProtocol(id: unknown): { tool: ToolDef; protocol: AnyProtocol } | null {
  if (typeof id !== "string" || id.length > 60) return null;
  for (const tool of TOOLS) {
    const protocol = (tool.protocols as readonly AnyProtocol[]).find((p) => p.id === id);
    if (protocol) return { tool, protocol };
  }
  return null;
}

export const toolIds = (): ToolId[] => TOOLS.map((t) => t.id);
