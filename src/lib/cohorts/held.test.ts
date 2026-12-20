import { describe, expect, it } from "vitest";
import { heldCounts, heldLectures, heldSource, type HeldLesson } from "./held";

const L = (id: string, extra: Partial<HeldLesson> = {}): HeldLesson => ({ id, title: `Lecture ${id}`, course_id: "k", course_title: "Psychology", week: 1, status: "unlocked", ...extra });
const lessons = [L("own"), L("c1a"), L("c1b"), L("c1c"), L("other")];
const c1 = { id: "c1", name: "Cohort 1" };
const c2 = { id: "c2", name: "Cohort 2" };
const links = new Map<string, string[]>([
  ["c1", ["c1a", "c1b", "c1c", "other"]],
  ["c2", ["own"]],
]);

describe("which lectures one person holds", () => {
  it("a Cohort 2 student with only their own lecture holds exactly one", () => {
    const held = heldLectures({ lessons, myCohorts: [c2], links, grants: [] });
    expect(held.map((h) => h.id)).toEqual(["own"]);
    expect(heldCounts(held, new Set()).open).toBe(1);
  });

  it("lectures given to one person show as given, in teaching order", () => {
    const held = heldLectures({ lessons, myCohorts: [c2], links, grants: ["c1c", "c1a"] });
    expect(held.map((h) => [h.id, h.given])).toEqual([
      ["own", false],
      ["c1a", true],
      ["c1c", true],
    ]);
  });

  it("taking a given lecture away takes it off the list and out of the count", () => {
    const before = heldLectures({ lessons, myCohorts: [c2], links, grants: ["c1a", "c1b", "c1c"] });
    const after = heldLectures({ lessons, myCohorts: [c2], links, grants: [] });
    expect(heldCounts(before, new Set()).open).toBe(4);
    expect(heldCounts(after, new Set()).open).toBe(1);
  });

  it("finished lectures they no longer hold are not counted as done (never '4 of 1')", () => {
    const held = heldLectures({ lessons, myCohorts: [c2], links, grants: [] });
    expect(heldCounts(held, new Set(["own", "c1a", "c1b", "c1c"]))).toEqual({ open: 1, done: 1 });
  });

  it("a lecture both shared with their cohort and given counts once and says both", () => {
    const held = heldLectures({ lessons, myCohorts: [c1], links, grants: ["c1a"] });
    expect(held.filter((h) => h.id === "c1a")).toHaveLength(1);
    expect(heldSource(held.find((h) => h.id === "c1a")!)).toBe("Cohort 1, and given to them");
    expect(heldCounts(held, undefined).open).toBe(4);
  });

  it("only the person's own cohorts count, never another cohort's lectures", () => {
    const held = heldLectures({ lessons, myCohorts: [c2], links, grants: [] });
    expect(held.some((h) => h.id === "other")).toBe(false);
  });

  it("locked, hidden, empty or unpublished lectures are listed but not counted as open", () => {
    const mixed = [L("own"), L("lk", { status: "live" }), L("hd", { status: "hidden" }), L("ev", { playable: false }), L("cp", { coursePublished: false })];
    const held = heldLectures({ lessons: mixed, myCohorts: [c2], links: new Map([["c2", ["own", "lk", "hd", "ev", "cp"]]]), grants: [] });
    expect(held.map((h) => h.closed ?? "open")).toEqual(["open", "locked", "hidden", "empty", "course_hidden"]);
    expect(heldCounts(held, new Set(["lk"])).open).toBe(1);
  });

  it("grants for lectures that no longer exist are left out", () => {
    const held = heldLectures({ lessons, myCohorts: [], links, grants: ["gone"] });
    expect(held).toEqual([]);
  });

  it("names more than one cohort plainly", () => {
    expect(heldSource({ fromCohorts: [c1, c2], given: false })).toBe("Cohort 1 and Cohort 2");
    expect(heldSource({ fromCohorts: [], given: true })).toBe("Given to them");
  });
});
