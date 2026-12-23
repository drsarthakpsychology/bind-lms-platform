import type { FigureDef } from "./types";
import { layoutLabels, parseViewBox } from "./layout";
import { FZ_RE } from "./text-size";

/**
 * Checks a figure's drawing as rendered SVG markup: how big its own text is on
 * a phone, and whether any two pieces of its text overlap. Used by the figure
 * tests (render with react-dom/server there; app code never imports it).
 */
export type TextBox = { s: string; x0: number; y0: number; x1: number; y1: number; fs: number; rotated?: boolean };

const num = (attrs: string, name: string) => {
  const m = new RegExp(`\\s${name}="(-?[\\d.]+)"`).exec(attrs);
  return m ? Number(m[1]) : undefined;
};

/** Rough boxes of every unrotated <text> (and each tspan line) in the markup. */
export function textBoxes(markup: string, k = 1): TextBox[] {
  const out: TextBox[] = [];
  const re = /<text([^>]*)>([\s\S]*?)<\/text>/g;
  for (let m = re.exec(markup); m; m = re.exec(markup)) {
    const attrs = m[1];
    // Rotated text (axis titles) counts for size but not for position checks.
    const rotated = /transform=/.test(attrs);
    const scaled = FZ_RE.exec(attrs);
    const fs = scaled ? Number(scaled[1]) * k : (num(attrs, "font-size") ?? 10);
    const anchor = /text-anchor="(start|middle|end)"/.exec(attrs)?.[1] ?? "start";
    const x = num(attrs, "x") ?? 0;
    let y = num(attrs, "y") ?? 0;
    const lines: { s: string; x: number; y: number }[] = [];
    if (/<tspan/.test(m[2])) {
      const tre = /<tspan([^>]*)>([\s\S]*?)<\/tspan>/g;
      for (let t = tre.exec(m[2]); t; t = tre.exec(m[2])) {
        const dy = num(t[1], "dy") ?? 0;
        const ty = num(t[1], "y");
        y = ty ?? y + dy;
        lines.push({ s: t[2].replace(/<[^>]+>/g, ""), x: num(t[1], "x") ?? x, y });
      }
    } else lines.push({ s: m[2].replace(/<[^>]+>/g, ""), x, y });
    for (const l of lines) {
      const s = l.s.replace(/&[a-z#0-9]+;/g, "x").trim();
      if (!s) continue;
      const w = s.length * fs * 0.55;
      const x0 = anchor === "middle" ? l.x - w / 2 : anchor === "end" ? l.x - w : l.x;
      out.push({ s, x0, x1: x0 + w, y0: l.y - fs * 0.78, y1: l.y + fs * 0.2, fs, ...(rotated ? { rotated: true } : {}) });
    }
  }
  return out;
}

/** Pairs of text pieces whose boxes overlap by more than a sliver. */
export function overlaps(all: TextBox[]): string[] {
  const boxes = all.filter((b) => !b.rotated);
  const bad: string[] = [];
  for (let i = 0; i < boxes.length; i++)
    for (let j = 0; j < i; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ox > 1.5 && oy > 1.5) bad.push(`"${a.s}" overlaps "${b.s}"`);
    }
  return bad;
}

/** The smallest drawing text, in screen pixels, when the figure fills a phone of `screen` px. */
export function smallestTextPx(f: FigureDef, boxes: TextBox[], screen = 390): number {
  // The figure card sits inside a 16px page gutter with its own 14px padding and border.
  const L = layoutLabels(f.viewBox, f.labels, screen - 60);
  // A drawing with no words of its own has nothing too small to read.
  if (!boxes.length) return Infinity;
  return Math.min(...boxes.map((b) => b.fs)) / L.upp;
}

/**
 * Number circles (and, on a wide screen, the names beside them) that would
 * be cut off by the figure's frame, for a drawing `px` pixels wide. Mirrors
 * the placement in figure.tsx.
 */
export function calloutsOutside(f: FigureDef, px: number): string[] {
  const L = layoutLabels(f.viewBox, f.labels, px);
  const u = L.upp;
  const r = (L.wide ? 10 : 12) * u;
  const pad = 1.6 * u;
  const [vx, , vw] = L.viewBox;
  const bad: string[] = [];
  for (const p of L.placed) {
    const left = p.side === "left";
    const cx = left ? L.leftEdge - r : L.rightEdge + r;
    let lo = cx - r - pad;
    let hi = cx + r + pad;
    if (L.wide) {
      const w = Math.max(...p.lines.map((t) => t.length * 7.3)) * u;
      if (left) lo = cx - r - 6 * u - w;
      else hi = cx + r + 6 * u + w;
    }
    if (lo < vx - 0.5 || hi > vx + vw + 0.5) bad.push(`${p.id} callout cut off at ${px}px`);
  }
  return bad;
}

/** Text that runs past the left or right edge of the drawing. */
export function outside(f: FigureDef, boxes: TextBox[]): string[] {
  const [x, , w] = parseViewBox(f.viewBox);
  return boxes.filter((b) => !b.rotated).filter((b) => b.x0 < x - 2 || b.x1 > x + w + 2).map((b) => `"${b.s}" runs outside the drawing`);
}

/**
 * Words crossed out by a label's leader line or covered by its dot, for a
 * drawing `px` pixels wide. The line runs from the number circle in the
 * margin to the point on the part.
 */
export function crossedText(f: FigureDef, boxes: TextBox[], px: number): string[] {
  const L = layoutLabels(f.viewBox, f.labels, px);
  const bad: string[] = [];
  for (const p of L.placed) {
    const x1 = p.side === "left" ? L.leftEdge : L.rightEdge;
    for (const b of boxes) {
      if (b.rotated) continue;
      // The letters themselves: a line just above or below them is fine.
      const h = b.y1 - b.y0;
      const [x0, xe, y0, y1] = [b.x0 + 1, b.x1 - 1, b.y0 + h * 0.18, b.y1 - h * 0.18];
      // Clip the leader to the box (Liang and Barsky).
      let a = 0;
      let z = 1;
      const dx = p.tx - x1;
      const dy = p.ty - p.y;
      for (const [q, r] of [[-dx, x1 - x0], [dx, xe - x1], [-dy, p.y - y0], [dy, y1 - p.y]]) {
        if (q === 0) {
          if (r < 0) z = -1;
        } else if (q < 0) a = Math.max(a, r / q);
        else z = Math.min(z, r / q);
      }
      if (a < z) bad.push(`${p.id} crosses "${b.s}"`);
    }
  }
  return bad;
}
