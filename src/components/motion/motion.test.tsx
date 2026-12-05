// @vitest-environment jsdom
import * as React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Burst, DrawnRule, SketchUnderline, Sparks, StampBadge } from "./graphics";
import { TabGlide } from "./glide";
import { IdleArt } from "./idle-art";
import { useLive } from "./live";
import { ScoreDial, StreakMeter } from "@/components/reactions/graphics";
import { Figure } from "@/components/study/figures/figure";
import { ProgressRing, TabRow } from "@/components/ds";

const here = (...p: string[]) => join(process.cwd(), ...p);
const kitCss = readFileSync(here("src/components/motion/graphics.module.css"), "utf8");
const figCss = readFileSync(here("src/components/study/figures/figure.module.css"), "utf8");
const globalCss = readFileSync(here("src/app/globals.css"), "utf8");

/** The body of every `@media (<query>) { ... }` block in a stylesheet, joined. */
function media(css: string, query: string): string {
  let out = "";
  let from = 0;
  for (;;) {
    const at = css.indexOf(`@media (${query})`, from);
    if (at < 0) break;
    const open = css.indexOf("{", at);
    let depth = 1;
    let i = open + 1;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
    }
    out += css.slice(open + 1, i - 1);
    from = i;
  }
  return out;
}
/** A stylesheet with its "motion allowed" blocks and its @keyframes removed: what a Reduce Motion reader gets. */
function still(css: string): string {
  let out = css;
  for (const q of ["prefers-reduced-motion: no-preference"]) {
    for (;;) {
      const at = out.indexOf(`@media (${q})`);
      if (at < 0) break;
      const open = out.indexOf("{", at);
      let depth = 1;
      let i = open + 1;
      for (; i < out.length && depth > 0; i++) {
        if (out[i] === "{") depth++;
        else if (out[i] === "}") depth--;
      }
      out = out.slice(0, at) + out.slice(i);
    }
  }
  return out;
}

type IOCallback = (entries: { isIntersecting: boolean }[]) => void;
let ioCallbacks: IOCallback[] = [];
function mockIO() {
  ioCallbacks = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IOCallback) {
        ioCallbacks.push(cb);
      }
      observe() {}
      disconnect() {}
    },
  );
}
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("reduced motion", () => {
  it("every animation in the kit sits behind the 'motion allowed' media query", () => {
    const calm = still(kitCss).replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
    expect(calm).not.toMatch(/animation(-name)?\s*:/);
    expect(media(kitCss, "prefers-reduced-motion: no-preference")).toMatch(/animation:/);
  });

  it("the burst is not drawn at all with Reduce Motion, and its pieces are hidden until they fly", () => {
    expect(media(kitCss, "prefers-reduced-motion: reduce")).toMatch(/\.burst\s*\{\s*display:\s*none/);
    expect(still(kitCss)).toMatch(/\.piece\s*\{[^}]*opacity:\s*0/);
  });

  it("the tab underline jumps, and idle drawings stand still", () => {
    expect(media(kitCss, "prefers-reduced-motion: reduce")).toMatch(/\.glideBar\s*\{\s*transition:\s*none/);
    // Loops are also paused unless the drawing is on screen in a showing tab.
    expect(still(kitCss)).toMatch(/\.idle \*\s*\{[^}]*animation-play-state:\s*paused/);
    expect(kitCss).toMatch(/\.idle\[data-live\] \*\s*\{\s*animation-play-state:\s*running/);
  });

  it("figures only move when motion is allowed AND the figure is in view; otherwise the finished drawing shows", () => {
    const calm = still(figCss);
    expect(calm).not.toMatch(/data-draw|data-pop|data-fire|data-fade/);
    const moving = media(figCss, "prefers-reduced-motion: no-preference");
    for (const part of ["data-draw", "data-fade", "data-pop", "data-fire"]) {
      expect(moving).toContain(`.fig[data-live] [${part}]`);
    }
  });

  it("the ring fill and the fold reveal are behind the same query", () => {
    const moving = media(globalCss, "prefers-reduced-motion: no-preference");
    expect(moving).toMatch(/\.ds-ring-fill\s*\{/);
    expect(moving).toMatch(/details\[open\] > \.ds-fold-body\s*\{/);
    expect(still(globalCss)).not.toMatch(/\.ds-ring-fill\s*\{/);
  });

  it("only transform, opacity and a line drawing itself are animated", () => {
    const frames = [...kitCss.matchAll(/@keyframes[^{]+\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map((m) => m[1]).join("\n");
    const props = new Set([...frames.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]));
    for (const p of props) expect(["opacity", "translate", "scale", "rotate", "transform", "stroke-dashoffset"]).toContain(p);
  });
});

describe("graphics never get in the way", () => {
  it("a button under a burst takes the click at once", () => {
    const onClick = vi.fn();
    render(
      <div style={{ position: "relative" }}>
        <Burst />
        <button type="button" onClick={onClick}>
          Continue
        </button>
      </div>,
    );
    const burst = document.querySelector("[data-burst]")!;
    expect(burst).toHaveAttribute("aria-hidden", "true");
    expect(burst.querySelector("button, a, [tabindex]")).toBeNull();
    expect(kitCss).toMatch(/\.burst\s*\{[^}]*pointer-events:\s*none/);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("the same seed draws the same burst (server and browser agree)", () => {
    const a = render(<Burst seed={3} />).container.innerHTML;
    const b = render(<Burst seed={3} />).container.innerHTML;
    expect(a).toBe(b);
    expect(document.querySelectorAll("[data-burst]")[0].children.length).toBe(12);
  });

  it("rule, sketch marks and idle art are decoration: hidden from screen readers, no pointer events", () => {
    render(
      <>
        <DrawnRule />
        <SketchUnderline />
        <Sparks />
        <IdleArt kind="page" />
        <IdleArt kind="search" />
        <IdleArt kind="done" />
        <IdleArt kind="wait" />
      </>,
    );
    for (const el of document.querySelectorAll("[data-drawn-rule], [data-sketch], [data-idle]")) expect(el).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelectorAll("[data-idle]")).toHaveLength(4);
    for (const cls of ["rule", "sketch", "idle", "glideBar"]) expect(kitCss).toMatch(new RegExp(`\\.${cls}\\s*\\{[^}]*pointer-events:\\s*none`));
  });

  it("a stamp badge keeps its word as text and lands with the shared stamp moment", () => {
    render(<StampBadge>Passed</StampBadge>);
    const stamp = screen.getByText("Passed");
    expect(stamp.className).toContain("ds-stamp");
    expect(stamp.className).toContain("pointer-events-none");
    expect(stamp).not.toHaveAttribute("aria-hidden");
    render(<StampBadge decorative>Valid</StampBadge>);
    expect(screen.getByText("Valid")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("TabGlide", () => {
  it("tabs are clickable on the first frame and keep their own underline until the row is measured", () => {
    function Tabs() {
      const [tab, setTab] = React.useState<"a" | "b">("a");
      return (
        <TabGlide>
          <TabRow
            label="Parts"
            tabs={[
              { id: "a", label: "Lectures" },
              { id: "b", label: "Materials" },
            ]}
            current={tab}
            onSelect={setTab}
          />
        </TabGlide>
      );
    }
    render(<Tabs />);
    // jsdom measures every box as 0 wide, the same as a row that has not been laid out yet:
    // the glide must not hide the tabs' own underline in that state.
    expect(document.querySelector("[data-glide]")).not.toHaveAttribute("data-ready");
    const second = screen.getByRole("tab", { name: "Materials" });
    fireEvent.click(second);
    expect(second).toHaveAttribute("aria-selected", "true");
    const bar = document.querySelector("[data-glide] > span[aria-hidden]")!;
    expect(bar.querySelector("*")).toBeNull();
  });

  it("places the bar under the chosen tab with a transform, with no transition the first time", () => {
    const rect = (left: number, width: number) => ({ left, width, right: left + width, top: 0, bottom: 0, height: 0, x: left, y: 0, toJSON: () => ({}) }) as DOMRect;
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute("role") === "tab") return this.getAttribute("aria-selected") === "true" ? rect(130, 80) : rect(20, 70);
      return rect(20, 300);
    });
    render(
      <TabGlide>
        <TabRow
          label="Parts"
          tabs={[
            { id: "a", label: "Lectures" },
            { id: "b", label: "Materials" },
          ]}
          current="b"
        />
      </TabGlide>,
    );
    const box = document.querySelector("[data-glide]")!;
    const bar = box.querySelector<HTMLElement>(":scope > span[aria-hidden]")!;
    expect(bar.style.transform).toBe("translateX(110.0px) scaleX(80.0)");
    // Ready, but not yet "go": the first placement does not slide in from the corner.
    expect(box.getAttribute("data-ready")).toBe("");
    spy.mockRestore();
  });
});

describe("useLive", () => {
  function Probe({ once }: { once?: boolean }) {
    const ref = React.useRef<HTMLDivElement>(null);
    useLive(ref, { once });
    return <div ref={ref} data-testid="probe" />;
  }

  it("is live only while on screen", () => {
    mockIO();
    render(<Probe />);
    const el = screen.getByTestId("probe");
    expect(el).not.toHaveAttribute("data-live");
    act(() => ioCallbacks[0]([{ isIntersecting: true }]));
    expect(el).toHaveAttribute("data-live");
    act(() => ioCallbacks[0]([{ isIntersecting: false }]));
    expect(el).not.toHaveAttribute("data-live");
  });

  it("stops when the tab is hidden and picks up when it shows again", () => {
    mockIO();
    render(<Probe />);
    const el = screen.getByTestId("probe");
    act(() => ioCallbacks[0]([{ isIntersecting: true }]));
    const state = vi.spyOn(document, "visibilityState", "get");
    state.mockReturnValue("hidden");
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(el).not.toHaveAttribute("data-live");
    state.mockReturnValue("visible");
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(el).toHaveAttribute("data-live");
    state.mockRestore();
  });

  it("once: plays the first time it is seen and stays", () => {
    mockIO();
    render(<Probe once />);
    const el = screen.getByTestId("probe");
    act(() => ioCallbacks[0]([{ isIntersecting: true }]));
    act(() => ioCallbacks[0]([{ isIntersecting: false }]));
    expect(el).toHaveAttribute("data-live");
  });
});

describe("where the graphics are used", () => {
  it("the score dial throws a burst for four in five or better, and not below", () => {
    const good = render(<ScoreDial right={8} total={10} />);
    expect(good.container.querySelector("[data-burst]")).not.toBeNull();
    expect(screen.getByRole("img", { name: "8 of 10 right" })).toBeInTheDocument();
    good.unmount();
    const low = render(<ScoreDial right={7} total={10} />);
    expect(low.container.querySelector("[data-burst]")).toBeNull();
    low.unmount();
    expect(render(<ScoreDial right={0} total={0} />).container.querySelector("[data-burst]")).toBeNull();
  });

  it("the streak meter marks three and five in a row", () => {
    for (const [n, on] of [[2, false], [3, true], [4, false], [5, true], [6, false]] as const) {
      const r = render(<StreakMeter streak={n} />);
      expect(Boolean(r.container.querySelector("[data-burst]"))).toBe(on);
      r.unmount();
    }
  });

  it("a progress ring carries its length for the fill and still says its value", () => {
    render(<ProgressRing pct={40} label="Module" />);
    expect(screen.getByRole("img", { name: "Module: 40%" })).toBeInTheDocument();
    const arc = document.querySelector<SVGCircleElement>(".ds-ring-fill")!;
    expect(Number(arc.style.getPropertyValue("--ds-ring-c"))).toBeGreaterThan(100);
  });

  it("an animated figure is complete before it plays, plays once in view, and its controls work at once", () => {
    mockIO();
    render(<Figure d={{ type: "figure", id: "forgetting-curve" } as never} />);
    const fig = document.querySelector("figure")!;
    const curve = fig.querySelector("[data-draw]")!;
    // The whole curve is in the page from the first frame: no dash pattern until it plays.
    expect(curve.getAttribute("stroke-dasharray")).toBeNull();
    expect(curve.getAttribute("d")!.length).toBeGreaterThan(20);
    expect(fig).not.toHaveAttribute("data-live");
    // A label can be opened before the figure has played.
    fireEvent.click(screen.getByRole("button", { name: /Steep early loss/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Over half the savings");
    act(() => ioCallbacks[0]([{ isIntersecting: true }]));
    expect(fig).toHaveAttribute("data-live");
  });

  it("the neuron's signal sparks are hidden unless playing and never take a tap", () => {
    mockIO();
    render(<Figure d={{ type: "figure", id: "neuron" } as never} />);
    const sparks = document.querySelectorAll("[data-fire]");
    expect(sparks.length).toBe(11);
    for (const s of sparks) {
      expect(s.getAttribute("opacity")).toBe("0");
      expect(s.getAttribute("pointer-events")).toBe("none");
    }
  });
});
