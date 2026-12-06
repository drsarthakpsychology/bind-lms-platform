/**
 * Testing Lab: what the browser may see. Takes the keys, reasons, ok flags
 * and model paragraphs off the content before it leaves the server. Server
 * only (it imports the content).
 */
import type { ConvertPublic, Field, InterpretPublic, ProtocolPublic, ToolCard, ToolDef, ToolPublic } from "./types";
import { TOOLS, type AnyProtocol } from "./tools";
import { convertSheet, scoreSheet, type Keyed } from "./score";

const bare = (k: Keyed): Field => ({ id: k.id, label: k.label, shows: k.shows, note: k.note, input: k.input });

export function protocolPublic(tool: ToolDef, p: AnyProtocol): ProtocolPublic {
  const s = scoreSheet(tool, p);
  return {
    id: p.id,
    title: p.title,
    level: p.level,
    client: p.client,
    intro: p.intro,
    record: s.record,
    score: s.groups.map((g) => ({ title: g.title, fields: g.fields.map(bare) })),
  };
}

export function convertPublic(tool: ToolDef, p: AnyProtocol): ConvertPublic {
  const c = convertSheet(tool, p);
  return { tables: c.tables, fields: c.fields.map(bare) };
}

export function interpretPublic(p: AnyProtocol): InterpretPublic {
  return { prompt: p.interpret.prompt, options: p.interpret.options.map((o) => ({ id: o.id, text: o.text })) };
}

const byLevel = <T extends { level: number }>(a: readonly T[]) => [...a].sort((x, y) => x.level - y.level);

export function toolPublic(tool: ToolDef): ToolPublic {
  return {
    id: tool.id,
    name: tool.name,
    short: tool.short,
    source: tool.source,
    script: tool.script,
    checks: tool.checks.map((c) => ({ id: c.id, prompt: c.prompt, options: c.options })),
    protocols: byLevel(tool.protocols as readonly AnyProtocol[]).map((p) => {
      try {
        return protocolPublic(tool, p);
      } catch (e) {
        // One bad content edit must not break the whole tool page.
        console.error("Testing Lab case unavailable:", p.id, e instanceof Error ? e.message : e);
        return { id: p.id, title: p.title, level: p.level, client: p.client, score: [], unavailable: true };
      }
    }),
  };
}

export function toolCards(): ToolCard[] {
  return TOOLS.map((t) => ({ id: t.id, name: t.name, short: t.short, protocols: byLevel(t.protocols as readonly AnyProtocol[]).map((p) => ({ id: p.id, title: p.title, level: p.level })) }));
}

