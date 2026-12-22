import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIGURES } from "@/components/study/figures/registry";
import { ALL_QUESTIONS } from "@/content/prep";
import { CONCEPTS } from "@/content/prep/visuals";
import { LONG_QA } from "@/content/prep-long";
import { MODULES } from "@/lib/study";
import { parseBlocks } from "./parse";
import { resolveLinks, unmatchedNames, widgetsIn } from "./links";
import type { StudyModule, WidgetData, WidgetKind } from "./types";
import { forgettingPlot, journeyRoutes, journeyStops, levelPlot, lostNotes, pairing, reliefRun, remembered, rewardRun, steadyPeak, timeTicks, timeWords } from "./visual-data";

const parts = (id: string) => FIGURES[id]?.labels.map((l) => l.id) ?? null;

describe("names in the content match something in the picture", () => {
  const check = (where: string, kind: WidgetKind, data: unknown) => unmatchedNames(kind, data as WidgetData, parts).map((e) => `${where} ${kind}: ${e}`);
  it("on every study page (journey stops, figure parts, arrows, same-picture links)", () => {
    expect(MODULES.flatMap((m) => m.sections.flatMap((s) => widgetsIn(s.blocks).flatMap((w) => check(`${m.id} ${s.num}`, w.kind, w.data))))).toEqual([]);
  });
  it("in every exam prep picture and long answer", () => {
    expect([
      ...CONCEPTS.flatMap((c) => check(c.id, c.v.kind, c.v.data)),
      ...ALL_QUESTIONS.flatMap((q) => (q.visual ? check(q.id, q.visual.kind, q.visual.data) : [])),
      ...LONG_QA.flatMap((q) => (q.visuals ?? []).flatMap((v) => check(q.id, v.kind, v.data))),
    ]).toEqual([]);
  });
  it("catches a wrong name", () => {
    expect(unmatchedNames("journey", { drug: "x", target: "y", routes: ["nasal"], notes: { gut: "lost words" } }, parts)).toHaveLength(1);
    expect(unmatchedNames("figure", { id: "brain-lateral", focus: ["nose"] }, parts)).toHaveLength(1);
    expect(unmatchedNames("figure", { id: "no-such" }, parts)).toHaveLength(1);
    expect(unmatchedNames("link", { home: "brain/9-9", kind: "curve" }, parts)).toHaveLength(1);
    expect(unmatchedNames("flow", { layout: "chain", nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }], edgeLabels: { "b>a": "x" } }, parts)).toHaveLength(1);
  });
});

describe("same-picture links", () => {
  const page = (id: string, text: string) => ({ id, sections: [{ id: "1-1", num: "1.1", blocks: parseBlocks(text.split("\n")) }] }) as unknown as StudyModule;
  it("carry the picture of their home, with their own changes on top", () => {
    const mods = resolveLinks([
      page("home", ':::widget curve\n{"kind":"half-life","title":"Half-life"}\n:::'),
      page("other", ':::widget link\n{"home":"home/1.1","kind":"curve","note":"Look at the missed dose.","with":{"plan":"miss"}}\n:::\n\n:::widget link\n{"figure":"brain-lateral","title":"The brain from the side"}\n:::'),
    ]);
    const [a, b] = widgetsIn(mods[1].sections[0].blocks);
    expect(a.data).toMatchObject({ pic: { kind: "curve", data: { kind: "half-life", title: "Half-life", plan: "miss" } } });
    expect(b.data).toMatchObject({ pic: { kind: "figure", data: { id: "brain-lateral" } } });
  });
});

describe("journeys", () => {
  it("open on a route that is offered", () => {
    expect(journeyRoutes({ routes: ["nasal", "iv"] }).start).toBe("nasal");
    expect(journeyRoutes({ route: "depot" }).start).toBe("depot");
    expect(journeyRoutes({}).start).toBe("oral");
  });
  it("keep words written under an older stop name", () => {
    const stops = journeyStops({ drug: "x", target: "y", notes: { brain: "Acts here.", elimination: "Gone." } }, "oral");
    expect(stops.find((s) => s.id === "target")!.text).toBe("Acts here.");
    expect(stops.find((s) => s.id === "out")!.text).toBe("Gone.");
    expect(lostNotes({ route: "depot", notes: { liver: "Cleared.", gut: "never shown" } })).toEqual(["gut"]);
  });
});

describe("blood levels", () => {
  const peakAfter = (p: ReturnType<typeof levelPlot>, t: number) => Math.max(...p.pts.filter(([x]) => x >= t).map(([, y]) => y));
  it("settle at the textbook level, on axes that do not move with the half-life", () => {
    const p = levelPlot(24, 24, "steady");
    expect(steadyPeak(24, 24)).toBeCloseTo(2, 5);
    expect(peakAfter(p, 24 * 8)).toBeCloseTo(2, 1);
    const shorter = levelPlot(12, 24, "steady", 24);
    expect(shorter.top).toBe(p.top);
    expect(shorter.span).toBe(p.span);
    expect(peakAfter(shorter, 24 * 8)).toBeLessThan(peakAfter(p, 24 * 8));
  });
  it("a missed dose, a stop and a loading dose do what they say", () => {
    const miss = levelPlot(24, 24, "miss");
    expect(miss.doses.some((d) => d.t === miss.at)).toBe(false);
    const stop = levelPlot(24, 24, "stop");
    expect(Math.max(...stop.doses.map((d) => d.t))).toBeLessThan(stop.at!);
    expect(stop.pts.at(-1)![1]).toBeLessThan(0.05);
    expect(levelPlot(24, 24, "load").doses[0].amount).toBeCloseTo(2, 5);
    for (const p of [miss, stop, levelPlot(840, 672, "steady"), levelPlot(3, 24, "steady")]) expect(Math.max(...p.pts.map(([, y]) => y))).toBeLessThan(p.top);
  });
  it("uses the unit a person would", () => {
    expect(timeWords(1)).toBe("1 hour");
    expect(timeWords(216)).toBe("9 days");
    expect(timeWords(840)).toBe("5 weeks");
    for (const span of [48, 240, 700, 3000, 12000]) expect(timeTicks(span).ticks.length).toBeLessThanOrEqual(8);
  });
});

describe("learning and memory", () => {
  it("forgetting matches Ebbinghaus: about 34% after a day (fit 30), about 21% after a month, more with reviews", () => {
    expect(remembered(1)).toBeGreaterThan(0.28);
    expect(remembered(31)).toBeCloseTo(0.21, 2);
    const ends = [0, 1, 2, 3, 4].map((n) => forgettingPlot(n).end);
    expect([...ends].sort((a, b) => a - b)).toEqual(ends);
  });
  it("pairing grows, extinction fades, rest brings some back", () => {
    const v = pairing(["pair", "pair", "pair", "pair", "cue", "cue", "cue", "cue", "rest"]);
    expect(v[3]).toBeGreaterThan(v[0]);
    expect(v[7]).toBeLessThan(v[3]);
    expect(v[8]).toBeGreaterThan(v[7]);
    expect(v[8]).toBeLessThan(v[3]);
  });
  it("behaviour rewarded only sometimes lasts longer when rewards stop", () => {
    const left = (r: "every" | "some") => {
      const run = rewardRun([r, r, "none", "none", "none"]);
      return run[4].presses / run[1].presses;
    };
    expect(left("some")).toBeGreaterThan(left("every"));
  });
  it("giving in feeds the urge, staying weakens it", () => {
    expect(reliefRun(["do", "do"])[1].urge).toBeGreaterThan(reliefRun(["do"])[0].urge);
    expect(reliefRun(["stay", "stay"])[1].urge).toBeLessThan(reliefRun(["stay"])[0].urge);
    expect(reliefRun(["stay", "stay"])[1].peak).toBeLessThan(0.8);
  });
});

it("the phone app draws from the very same numbers and words", () => {
  const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8");
  expect(read("apps/mobile/src/study/widgets/visual-data.ts")).toBe(read("src/lib/study/visual-data.ts"));
});
