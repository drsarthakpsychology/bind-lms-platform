import { describe, expect, it } from "vitest";
import { caseProgress, firstTry, itemsFor, stepOpen } from "./gate";

const book = (ready: boolean, items: string[]) => ({ ready, map: new Map(items.map((i) => [i, true])) });

describe("Testing Lab step order", () => {
  it("opens a step only after the one before it is marked", () => {
    const b = book(true, ["p:score"]);
    expect(stepOpen(b, "p", "score")).toBe(true);
    expect(stepOpen(b, "p", "convert")).toBe(true);
    expect(stepOpen(b, "p", "interpret")).toBe(false);
    expect(stepOpen(b, "p", "report")).toBe(false);
    expect(stepOpen(book(true, ["p:interpret"]), "p", "report")).toBe(true);
    expect(stepOpen(book(true, []), "p", "convert")).toBe(false);
  });

  it("opens everything when the history cannot be read", () => {
    for (const s of ["convert", "interpret", "report"] as const) expect(stepOpen(book(false, []), "p", s)).toBe(true);
  });

  it("keeps the first marked attempt", () => {
    expect(firstTry(book(true, []), "p:report")).toBe(true);
    expect(firstTry(book(true, ["p:report"]), "p:report")).toBe(false);
  });

  it("reads the step and the one before it", () => {
    expect(itemsFor("p", "score")).toEqual(["p:score"]);
    expect(itemsFor("p", "report")).toEqual(["p:interpret", "p:report"]);
  });

  it("a case is done once every step is marked, whatever the first report scored", () => {
    const rows = (m: Record<string, boolean>) => (item: string) => (item in m ? { ok: m[item] } : undefined);
    expect(caseProgress("p", rows({}))).toEqual({ state: "new", firstReport: null });
    expect(caseProgress("p", rows({ "p:score": false }))).toEqual({ state: "started", firstReport: null });
    const all = { "p:score": false, "p:convert": true, "p:interpret": false };
    expect(caseProgress("p", rows({ ...all, "p:report": false }))).toEqual({ state: "done", firstReport: false });
    expect(caseProgress("p", rows({ ...all, "p:report": true }))).toEqual({ state: "done", firstReport: true });
  });
});
