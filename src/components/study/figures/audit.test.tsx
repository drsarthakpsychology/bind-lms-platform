import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIGURES } from "./registry";
import { outside, overlaps, smallestTextPx, textBoxes } from "./audit";
import { CLINICAL } from "./charts/clinical";
import { COURSE } from "./charts/course";
import { PHARM2 } from "./charts/pharm2";
import { THERAPY } from "./charts/therapy";

/**
 * Drawing checks for every figure: text inside the drawing, no two pieces of
 * text on top of each other, and (for the newer figures) text big enough to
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
const NEW = [...PHARM2, ...COURSE, ...THERAPY, ...CLINICAL];

describe("figure audit", () => {
  const rows = Object.keys(FIGURES).map((id) => {
    const f = FIGURES[id];
    const b = textBoxes(markup(id));
    return { id, px: smallestTextPx(f, b), overlaps: overlaps(b), outside: outside(f, b) };
  });
  if (process.env.FIGURE_AUDIT) writeFileSync(process.env.FIGURE_AUDIT, rows.map((r) => `${r.id}\t${r.px.toFixed(1)}px\t${[...r.overlaps, ...r.outside].join(" | ")}`).join("\n"));

  it("no figure's text runs outside its drawing", () => {
    expect(rows.filter((r) => r.outside.length).map((r) => `${r.id}: ${r.outside.join(", ")}`)).toEqual([]);
  });
  it("no figure has overlapping text", () => {
    expect(rows.filter((r) => r.overlaps.length && !KNOWN_OVERLAP.has(r.id)).map((r) => `${r.id}: ${r.overlaps.join(", ")}`)).toEqual([]);
  });
  it("the newer figures read on a 390px phone without zooming", () => {
    const small = rows.filter((r) => NEW.some((f) => f.id === r.id) && r.px < 7.5).map((r) => `${r.id} ${r.px.toFixed(1)}px`);
    expect(small).toEqual([]);
  });
});
