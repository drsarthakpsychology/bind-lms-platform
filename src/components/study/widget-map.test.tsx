// @vitest-environment jsdom
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { HEAVY_WIDGETS, placeholderRem } from "./widget-map";
import { HEAVY_WIDGETS as EAGER } from "./widget-map-eager";
import { Widget } from "./widgets";
import { Blocks } from "./blocks";
import type { Block, WidgetKind } from "@/lib/study/types";

beforeAll(() => {
  window.matchMedia =
    window.matchMedia ||
    ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }) as unknown as MediaQueryList);
});
afterEach(cleanup);

const dir = path.dirname(fileURLToPath(import.meta.url));

describe("widget map", () => {
  it("lists the same heavy kinds as the test copy", () => {
    expect(Object.keys(HEAVY_WIDGETS).sort()).toEqual(Object.keys(EAGER).sort());
  });

  it("gives every heavy kind a placeholder height", () => {
    for (const k of Object.keys(HEAVY_WIDGETS) as WidgetKind[]) expect(placeholderRem(k)).toBeGreaterThanOrEqual(14);
  });

  it("shows a placeholder that holds the height, then the real widget, for a visual and a figure", async () => {
    const { container } = render(<Widget kind="flow" data={{ layout: "chain", nodes: [{ id: "a", label: "Alpha node" }, { id: "b", label: "Beta node" }] } as never} />);
    const ph = container.querySelector<HTMLElement>('[data-widget-placeholder="flow"]');
    expect(ph).not.toBeNull();
    expect(ph!.style.minHeight).toBe(`${placeholderRem("flow")}rem`);
    await waitFor(() => expect(container.querySelector("[data-widget-placeholder]")).toBeNull(), { timeout: 10_000 });
    expect(container.textContent).toContain("Alpha node");
  }, 20_000);

  it("the placeholder has no movement of its own, so Reduce Motion needs nothing", () => {
    const src = fs.readFileSync(path.join(dir, "widget-map.tsx"), "utf8");
    expect(src).not.toMatch(/animate-|transition|motion\./);
  });
});

describe("a section without widgets", () => {
  it("renders without a widget placeholder", () => {
    const blocks = [{ t: "p", text: "Plain words." }] as unknown as Block[];
    render(<Blocks blocks={blocks} />);
    expect(screen.getByText("Plain words.")).toBeInTheDocument();
    expect(document.querySelector("[data-widget-placeholder]")).toBeNull();
  });

  it("blocks.tsx and widgets.tsx reach no heavy widget file by a static import", () => {
    for (const f of ["blocks.tsx", "widgets.tsx"]) {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      expect(src, f).not.toMatch(/from "\.\/(visuals|animations\d?|figures\/figure|scenes\/[\w-]+)"/);
    }
  });
});
