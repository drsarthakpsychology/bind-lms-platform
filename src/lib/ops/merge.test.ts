import { expect, it } from "vitest";
import { mergeSeen, mergedWords } from "./merge";

it("keeps what was typed, takes the rest from now, and names what both changed", () => {
  const seen = { name: "A", city: "B", tags: ["x"], work: "W" };
  const r = mergeSeen(seen, { ...seen, name: "Mine", tags: ["x", "y"] }, { name: "Theirs", city: "C", tags: ["x"], work: "W" });
  expect(r).toEqual({ value: { name: "Mine", city: "C", tags: ["x", "y"], work: "W" }, both: ["name"] });
  expect(mergedWords(["name"])).toContain("They also changed: name.");
});
