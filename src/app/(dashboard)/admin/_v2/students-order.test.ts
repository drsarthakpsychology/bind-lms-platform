import { describe, expect, it } from "vitest";
import { ariaSort, inOrder, pickRow } from "./students-order";

const row = (name: string, lecturesDone: number, lastSeen: string | null = null) => ({ name, lecturesDone, lastSeen, roll: null });

describe("students order", () => {
  const rows = [row("Diya", 2), row("Aarav", 9), row("Kabir", 2)];
  it("sorts, turns round, and keeps equal rows A to Z", () => {
    expect(inOrder(rows, "lectures").map((r) => r.name)).toEqual(["Aarav", "Diya", "Kabir"]);
    expect(inOrder(rows, "lectures", true).map((r) => r.name)).toEqual(["Diya", "Kabir", "Aarav"]);
    expect(inOrder(rows, "name", true).map((r) => r.name)).toEqual(["Kabir", "Diya", "Aarav"]);
  });
  it("tells a screen reader which way", () => {
    expect(ariaSort("lectures", "lectures", false)).toBe("descending");
    expect(ariaSort("name", "name", true)).toBe("descending");
    expect(ariaSort("name", "lectures", false)).toBeUndefined();
  });
});

describe("ticking rows", () => {
  const shown = ["a", "b", "c", "d"];
  it("shift ticks the run between, in either direction", () => {
    expect([...pickRow(new Set(["b"]), shown, "d", "b", true)].sort()).toEqual(["b", "c", "d"]);
    expect([...pickRow(new Set(["d"]), shown, "b", "d", true)].sort()).toEqual(["b", "c", "d"]);
  });
  it("shift on a ticked row unticks the run", () => {
    expect([...pickRow(new Set(["a", "b", "c"]), shown, "c", "a", true)]).toEqual([]);
  });
  it("is one row without shift, or when the last row is filtered away", () => {
    expect([...pickRow(new Set(), shown, "c", "a", false)]).toEqual(["c"]);
    expect([...pickRow(new Set(), shown, "c", "gone", true)]).toEqual(["c"]);
  });
});
