import type { GenoLink, GenoPerson } from "./types";

/**
 * Where each person and line of a case genogram goes: people in rows by
 * generation, couples joined by a line, children hanging from the couple's
 * midpoint. A link with one parent ("gm>fa" or "br+>ne") hangs the children
 * straight from that parent, with no couple line. Pure, so it is tested once
 * and drawn by the website (case-diagrams.tsx); the phone app mirrors it in
 * apps/mobile/src/practise/cases/workup-diagrams.tsx.
 */
export const GENO = { COL: 128, ROW: 132, S: 34, MIN_W: 360 } as const;

type Pt = { x: number; y: number };
export type GenoSegment = { kind: "couple" | "down" | "across" | "child"; x1: number; y1: number; x2: number; y2: number };

export function genoLayout(people: GenoPerson[], links: GenoLink[]): { w: number; h: number; pos: Map<string, Pt>; lines: GenoSegment[][] } {
  const { COL, ROW, S, MIN_W } = GENO;
  const gens = [...new Set(people.map((p) => p.gen))].sort();
  const byGen = gens.map((g) => people.filter((p) => p.gen === g));
  const most = Math.max(1, ...byGen.map((r) => r.length));
  const w = Math.max(MIN_W, most * COL + 24);
  const pos = new Map<string, Pt>();
  byGen.forEach((row, gi) => {
    const left = (w - row.length * COL) / 2 + COL / 2;
    row.forEach((p, i) => pos.set(p.id, { x: left + i * COL, y: 40 + gi * ROW }));
  });
  const h = 40 + (gens.length - 1) * ROW + 84;
  const lines = links.map((l) => {
    const a = l.couple[0] ? pos.get(l.couple[0]) : undefined;
    const b = l.couple[1] ? pos.get(l.couple[1]) : undefined;
    const kids = l.kids.map((k) => pos.get(k)).filter((x): x is Pt => !!x);
    const top = a && b ? { x: (a.x + b.x) / 2, y: a.y } : (a ?? b);
    const out: GenoSegment[] = [];
    if (!top) return out;
    if (a && b) out.push({ kind: "couple", x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    if (kids.length) {
      // A lone parent's line starts below the symbol, so it does not cross it.
      const from = a && b ? top.y : top.y + S / 2;
      const drop = kids[0].y - ROW / 2 + 6;
      const xs = [top.x, ...kids.map((k) => k.x)];
      out.push({ kind: "down", x1: top.x, y1: from, x2: top.x, y2: drop });
      out.push({ kind: "across", x1: Math.min(...xs), y1: drop, x2: Math.max(...xs), y2: drop });
      for (const k of kids) out.push({ kind: "child", x1: k.x, y1: drop, x2: k.x, y2: k.y - S / 2 });
    }
    return out;
  });
  return { w, h, pos, lines };
}
