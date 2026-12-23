import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The Blocks look (look_blocks): its colours hold WCAG 2.2 AA on every surface they sit on, light and dark. */
const css = readFileSync(join(__dirname, "../../app/globals.css"), "utf8");
const block = (sel: string) => {
  const i = css.indexOf(`\n${sel} {`);
  if (i < 0) throw new Error(`no ${sel}`);
  return css.slice(i, css.indexOf("\n}", i));
};
const BASE = { light: block(":root"), dark: block(".dark") };
const LOOK = { light: block(':root:has([data-look="blocks"])'), dark: block(':root.dark:has([data-look="blocks"])') };
type Theme = "light" | "dark";
const tok = (t: Theme, n: string): string => {
  for (const b of [LOOK[t], ...(t === "dark" ? [BASE.dark] : []), LOOK.light, BASE.light]) {
    const m = new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6})`).exec(b);
    if (m) return m[1];
  }
  throw new Error(n);
};
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const mix = (a: string, b: string, p: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * p + parseInt(b.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, "0")).join("");

describe.each(["light", "dark"] as const)("Blocks colours, %s", (t) => {
  it("words on tiles and pages: 4.5:1", () => {
    for (const s of ["background", "card", "popover", "tile-plain", "tile-wash"]) {
      expect(contrast(tok(t, "foreground"), tok(t, s)), `ink on ${s}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(tok(t, "muted-foreground"), tok(t, s)), `quiet on ${s}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(tok(t, "link"), tok(t, s)), `blue on ${s}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(tok(t, "tile-on-blue"), tok(t, "tile-blue"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(mix("#ffffff", tok(t, "tile-blue"), 0.88), tok(t, "tile-blue"))).toBeGreaterThanOrEqual(4.5);
    // The picture (TileArt) has its own place: words on the tile keep clear of it, so they are measured on the plain tile only.
    expect(css).toMatch(/\[data-size="2"\]\[data-art\] \.ds-tile-body \{ padding-right/);
    // A class day in the two weeks (--ds-class).
    expect(contrast(tok(t, "foreground"), t === "light" ? "#c3c8fb" : "#3b4288")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tok(t, "brand-foreground"), tok(t, "brand"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tok(t, "primary-foreground"), tok(t, "primary"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tok(t, "look-side-ink"), tok(t, "look-side"))).toBeGreaterThanOrEqual(4.5);
  });
  it("field edges, progress and the focus ring: 3:1", () => {
    for (const s of ["background", "card", "popover", "tile-plain"]) {
      expect(contrast(tok(t, "ds-field-line"), tok(t, s)), `field on ${s}`).toBeGreaterThanOrEqual(3);
      expect(contrast(tok(t, "ring"), tok(t, s)), `ring on ${s}`).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(tok(t, "link"), tok(t, "ds-track"))).toBeGreaterThanOrEqual(3);
    expect(contrast("#ffffff", mix("#ffffff", tok(t, "tile-blue"), 0.28))).toBeGreaterThanOrEqual(3);
    expect(contrast("#111111", mix("#111111", tok(t, "primary"), 0.22))).toBeGreaterThanOrEqual(3);
  });
});

it("nothing of the look applies without the switch", () => {
  const i = css.indexOf("BLOCKS (the look_blocks switch");
  // Rules after the header start from the switch, or style parts only Blocks draws (.ds-tile, .ds-big, .ds-blocks, .ds-day, .ds-pop).
  const rules = css.slice(i).replace(/\/\*[\s\S]*?\*\//g, "").match(/^\s*[^{}@\s][^{}]*(?=\{)/gm) ?? [];
  const stray = rules.map((r) => r.trim()).filter((r) => !/data-look="blocks"/.test(r) && !/ds-tile|ds-big|ds-pop|ds-blocks|ds-day/.test(r) && !/^(from|to|\d+%)/.test(r));
  expect(stray).toEqual([]);
});
