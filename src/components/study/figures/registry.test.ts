import { describe, expect, it } from "vitest";
import { ANATOMY } from "./anatomy";
import { CHARTS } from "./charts";
import { FIGURE_FILES, figureFile } from "./files";
import { FIGURES, FIGURE_ALIAS } from "./registry";

describe("figure registry", () => {
  it("every figure id is unique across the anatomy and charts libraries", () => {
    const ids = [...ANATOMY, ...CHARTS].map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(Object.keys(FIGURES).length).toBe(ids.length + Object.keys(FIGURE_ALIAS).length);
    // An old id draws the figure that was kept, and is never a figure of its own.
    for (const [old, kept] of Object.entries(FIGURE_ALIAS)) {
      expect(ids).not.toContain(old);
      expect(FIGURES[old]).toBe(FIGURES[kept]);
      expect(FIGURES[old]).toBeDefined();
    }
  });

  it("every figure is listed with the file that draws it, so a page can load just that file", async () => {
    expect(Object.values(FIGURE_FILES).flatMap((ids) => ids.split(" ")).sort()).toEqual([...ANATOMY, ...CHARTS].map((f) => f.id).sort());
    const files = import.meta.glob("./{anatomy,charts}/*.tsx");
    for (const [file, ids] of Object.entries(FIGURE_FILES)) {
      const mod = (await files[`./${file}.tsx`]()) as Record<string, unknown>;
      const drawn = Object.values(mod).flat().map((x) => (x as { id?: string } | null)?.id);
      for (const id of ids.split(" ")) expect(drawn, `${id} in ${file}`).toContain(id);
    }
    for (const old of Object.keys(FIGURE_ALIAS)) expect(figureFile(old)).toBeDefined();
    expect(figureFile("no-such-figure")).toBeUndefined();
  });
});
