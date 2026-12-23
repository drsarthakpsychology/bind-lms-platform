import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIGURES } from "./registry";
import { calloutsOutside, crossedText, outside, overlaps, smallestTextPx, textBoxes } from "./audit";

/**
 * Drawing checks for every figure: text inside the drawing, no two pieces of
 * text on top of each other, and every figure's text big enough to
 * read on a 390px phone without zooming. Set FIGURE_AUDIT to a file path to
 * write the whole table.
 */
const markup = (id: string) => {
  const f = FIGURES[id];
  const art = typeof f.art === "function" ? (f.art as (u: (n: string) => string) => ReactNode)((n) => `${f.id}-${n}`) : f.art;
  return renderToStaticMarkup(createElement("svg", { viewBox: f.viewBox }, art));
};

/** Older drawings with a deliberate overlap (a patient's crowded clock). */
const KNOWN_OVERLAP = new Set(["copy-and-clock"]);
/**
 * The homunculus fans many body-part words along the strip, rotated, so they
 * cannot grow without colliding; they are scaffolding (the parts a student
 * learns are its labels) and read with the zoom buttons. Its notes are 7.5px or more.
 */
const SMALL_OK: Record<string, number> = { homunculus: 6 };

describe("figure audit", () => {
  const rows = Object.keys(FIGURES).map((id) => {
    const f = FIGURES[id];
    const b = textBoxes(markup(id), f.textScale ?? 1);
    return { id, px: smallestTextPx(f, b), overlaps: overlaps(b), outside: outside(f, b) };
  });
  if (process.env.FIGURE_AUDIT) writeFileSync(process.env.FIGURE_AUDIT, rows.map((r) => `${r.id}\t${r.px.toFixed(1)}px\t${[...r.overlaps, ...r.outside].join(" | ")}`).join("\n"));

  it("no figure's text runs outside its drawing", () => {
    expect(rows.filter((r) => r.outside.length).map((r) => `${r.id}: ${r.outside.join(", ")}`)).toEqual([]);
  });
  it("no label line crosses out a word, on a phone or a laptop", () => {
    const bad = Object.values(FIGURES).flatMap((f) => {
      const b = textBoxes(markup(f.id), f.textScale ?? 1);
      return [...new Set([330, 900].flatMap((px) => crossedText(f, b, px)))].map((c) => `${f.id}: ${c}`);
    });
    expect(bad).toEqual([]);
  });
  it("no figure has overlapping text", () => {
    expect(rows.filter((r) => r.overlaps.length && !KNOWN_OVERLAP.has(r.id)).map((r) => `${r.id}: ${r.overlaps.join(", ")}`)).toEqual([]);
  });
  it("every figure's own text reads on a 390px phone without zooming (7.5px or more)", () => {
    const small = rows.filter((r) => r.px < (SMALL_OK[r.id] ?? 7.5)).map((r) => `${r.id} ${r.px.toFixed(1)}px`);
    expect(small).toEqual([]);
  });
  it("no number circle or name is cut off by the frame, on a phone or a laptop", () => {
    const bad = Object.values(FIGURES).flatMap((f) => [...calloutsOutside(f, 270), ...calloutsOutside(f, 330), ...calloutsOutside(f, 900)].map((b) => `${f.id}: ${b}`));
    expect(bad).toEqual([]);
  });
});
