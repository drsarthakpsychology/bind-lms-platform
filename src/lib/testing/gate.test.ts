import { describe, expect, it } from "vitest";
import { firstTry, itemsFor, stepOpen } from "./gate";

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
});
