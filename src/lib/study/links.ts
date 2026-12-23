import type { Block, LinkData, StudyModule, WidgetData, WidgetKind } from "./types";
import { lostNotes, type JourneyRoute } from "./visual-data";

/**
 * A picture lives in one place, its home. Anywhere else the text points to it
 * with a `link` widget, which shows as one closed line and opens the same
 * picture in place. Here each link gets its picture when the course is built.
 */

type WidgetBlock = Extract<Block, { t: "widget" }>;

export function widgetsIn(blocks: readonly Block[], out: WidgetBlock[] = []): WidgetBlock[] {
  for (const b of blocks) {
    if (b.t === "widget") out.push(b);
    else if ("blocks" in b && Array.isArray(b.blocks)) widgetsIn(b.blocks, out);
  }
  return out;
}

/** The picture a link points to, or null when it points to nothing. */
function pictureOf(d: LinkData, modules: readonly StudyModule[]): LinkData["pic"] | null {
  if (d.figure) return { kind: "figure", data: { id: d.figure, ...d.with } };
  if (!d.home || !d.kind || d.kind === "link") return null;
  const [mod, sec] = d.home.split("/");
  const section = modules.find((m) => m.id === mod)?.sections.find((s) => s.id === (sec ?? "").replace(/\./g, "-"));
  const found = section ? widgetsIn(section.blocks).filter((w) => w.kind === d.kind)[(d.n ?? 1) - 1] : undefined;
  return found ? { kind: found.kind, data: { ...found.data, ...d.with } } : null;
}

export function resolveLinks(modules: StudyModule[]): StudyModule[] {
  for (const m of modules)
    for (const s of m.sections)
      for (const w of widgetsIn(s.blocks)) {
        if (w.kind !== "link") continue;
        const d = w.data as LinkData;
        const pic = pictureOf(d, modules);
        if (pic) w.data = { ...d, pic };
      }
  return modules;
}

type FigureParts = (id: string) => readonly string[] | null;

/**
 * Names in a widget's data that match nothing in its picture, so the words
 * beside them would never show: a journey stop that is not on the route, a
 * figure part that does not exist, an arrow between boxes that are not there,
 * a link with no home. Empty when all is well. The Study tests run this over
 * every page, so a wrong name fails there and not in front of a student.
 */
export function unmatchedNames(kind: WidgetKind, data: WidgetData, partsOf: FigureParts): string[] {
  const d = data as Record<string, unknown>;
  switch (kind) {
    case "journey":
      return lostNotes(d as { route?: JourneyRoute; routes?: JourneyRoute[]; notes?: Record<string, string> }).map((k) => `note "${k}" is not a stop on any route offered`);
    case "figure": {
      const parts = partsOf(String(d.id));
      if (!parts) return [`there is no figure "${String(d.id)}"`];
      return ((d.focus as string[] | undefined) ?? []).filter((f) => !parts.includes(f)).map((f) => `figure "${String(d.id)}" has no part "${f}"`);
    }
    case "flow": {
      const nodes = d.nodes as { id: string; parent?: string }[];
      const ids = nodes.map((n) => n.id);
      const next = new Set(ids.map((id, i) => `${id}>${ids[i + 1] ?? (d.layout === "cycle" ? ids[0] : "")}`));
      return [
        ...nodes.filter((n) => n.parent && !ids.includes(n.parent)).map((n) => `box "${n.id}" hangs from "${n.parent}", which does not exist`),
        ...(d.layout === "tree" ? [] : Object.keys((d.edgeLabels as object | undefined) ?? {}).filter((k) => !next.has(k)).map((k) => `arrow "${k}" does not join two neighbouring boxes`)),
      ];
    }
    case "link": {
      const l = d as LinkData;
      if (!l.pic) return [`link points to nothing (${l.figure ?? `${l.home ?? "no home"} ${l.kind ?? "no kind"}`})`];
      return unmatchedNames(l.pic.kind, l.pic.data as WidgetData, partsOf);
    }
    default:
      return [];
  }
}
