import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { FIGURES } from "@/components/study/figures/registry";
import { layoutLabels } from "@/components/study/figures/layout";
import { classesToAttrs, figureData, nativeSafe, plainFontSizes } from "./figure-svg";

/**
 * The phone app draws these SVGs with react-native-svg. On Android two valid
 * SVG values close the whole app (a Java exception): marker
 * orient="auto-start-reverse" and web pointer-events values. Opening the
 * first revision note (Neuroscience) did exactly that.
 */
describe("figure SVG for the app", () => {
  it("rewrites the values that crash react-native-svg on Android", () => {
    expect(nativeSafe('<marker orient="auto-start-reverse"/><path pointer-events="visibleStroke" d="M0 0"/><g pointer-events="none"/>')).toBe('<marker orient="auto"/><path d="M0 0"/><g pointer-events="none"/>');
  });

  it("no figure sends an Android-crashing value", async () => {
    for (const id of Object.keys(FIGURES)) {
      const f = await figureData(id);
      for (const svg of [f!.svg.light, f!.svg.dark]) {
        expect(svg, id).not.toMatch(/orient="(?!auto"|-?\d)/);
        expect(svg, id).not.toMatch(/pointer-events="(?!none"|auto"|box-none"|box-only")/);
        expect(svg, id).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  }, 60_000);

  it("turns Tailwind colour classes into plain attributes the app can draw", () => {
    expect(classesToAttrs('<rect x="1" fill="red" class="fill-brand/20 stroke-foreground"/>', "light")).toBe('<rect x="1" fill="#1d44d8" fill-opacity="0.2" stroke="#111111"/>');
    expect(classesToAttrs('<text class="fill-muted-foreground" x="2">a</text>', "dark")).toBe('<text x="2" fill="#b5b5b5">a</text>');
    expect(classesToAttrs('<path class="fill-none stroke-chart-1" d="M0 0"></path>', "dark")).toBe('<path d="M0 0" fill="none" stroke="#cdf24b"></path>');
  });

  it("every figure reaches the app with no class names, a title and a description", async () => {
    for (const id of Object.keys(FIGURES)) {
      const f = await figureData(id);
      for (const svg of [f!.svg.light, f!.svg.dark]) {
        expect(svg, id).not.toMatch(/\sclass="/);
        expect(svg, id).toMatch(/^<svg[^>]*><title>[^<]+<\/title><desc>[^<]+<\/desc>/);
      }
    }
  }, 60_000);

  it("turns scaled text sizes into plain font-size numbers", () => {
    expect(plainFontSizes('<text style="font-size:calc(10px * var(--fk, 1))" x="1">a</text>', 1.5)).toBe('<text font-size="15" x="1">a</text>');
    expect(plainFontSizes('<text style="font-size:calc(17px * var(--fk, 1));fill:#fff">b</text>', 1)).toBe('<text style="fill:#fff" font-size="17">b</text>');
  });

  it("no figure sends a CSS text size to the app", async () => {
    for (const id of Object.keys(FIGURES)) {
      const f = await figureData(id);
      expect(f!.svg.light, id).not.toMatch(/--fk|calc\(/);
    }
  }, 60_000);

  it("sends each label's website number, in that order, the same at every screen width", async () => {
    for (const id of Object.keys(FIGURES)) {
      const f = await figureData(id);
      const fig = FIGURES[id];
      expect(f!.labels.map((l) => l.n), id).toEqual(f!.labels.map((_, i) => i + 1));
      for (const px of [270, 330, 900]) {
        const web = new Map(layoutLabels(fig.viewBox, fig.labels, px).placed.map((p) => [p.id, p.n]));
        for (const l of f!.labels) expect(web.get(l.id), `${id} ${l.id} at ${px}`).toBe(l.n);
      }
    }
  }, 60_000);
});
