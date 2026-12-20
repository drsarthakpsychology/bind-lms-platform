import { describe, expect, it } from "vitest";

import { inOrder, moveLecture, moveToPlace, orderChanges, placeAtEndOfWeek, placeWords, stepLecture, type Slot } from "./lecture-order-edit";

const course: Slot[] = [
  { id: "a", week: 1, order: 1 },
  { id: "b", week: 1, order: 2 },
  { id: "c", week: 2, order: 3 },
  { id: "d", week: 2, order: 4 },
  { id: "e", week: 4, order: 5 },
];
const shape = (l: Slot[]) => l.map((s) => `${s.id}${s.week}`).join(" ");

describe("lecture order", () => {
  it("plays by week first, so a low number in a later week still comes later", () => {
    expect(shape(inOrder([{ id: "x", week: 2, order: 1 }, { id: "y", week: 1, order: 9 }]))).toBe("y1 x2");
  });

  it("moves lecture 5 to the top in one go and numbers the course 1 to 5", () => {
    const next = moveToPlace(course, "e", 1, 1);
    expect(shape(next)).toBe("e1 a1 b1 c2 d2");
    expect(next.map((s) => s.order)).toEqual([1, 2, 3, 4, 5]);
  });

  it("moves in front of a lecture, or to the end of a week", () => {
    expect(shape(moveLecture(course, "a", { week: 2, beforeId: "d" }))).toBe("b1 c2 a2 d2 e4");
    expect(shape(moveLecture(course, "a", { week: 2, beforeId: null }))).toBe("b1 c2 d2 a2 e4");
  });

  it("can open a new week, in the middle or at the end", () => {
    expect(shape(moveLecture(course, "a", { week: 3, beforeId: null }))).toBe("b1 c2 d2 a3 e4");
    expect(shape(moveLecture(course, "a", { week: 5, beforeId: null }))).toBe("b1 c2 d2 e4 a5");
  });

  it("a place past the end means last; a place in its own week counts without itself", () => {
    expect(shape(moveToPlace(course, "a", 2, 99))).toBe("b1 c2 d2 a2 e4");
    expect(shape(moveToPlace(course, "a", 1, 2))).toBe("b1 a1 c2 d2 e4");
  });

  it("changes nothing for a lecture or a target that is not there", () => {
    expect(shape(moveLecture(course, "zz", { week: 1, beforeId: null }))).toBe(shape(course));
    expect(shape(moveLecture(course, "a", { week: 1, beforeId: "c" }))).toBe(shape(course));
    expect(shape(moveLecture(course, "a", { week: 0, beforeId: null }))).toBe(shape(course));
  });

  it("the arrow keys step inside a week and cross to the next week at its edge", () => {
    expect(shape(stepLecture(course, "b", "up"))).toBe("b1 a1 c2 d2 e4");
    expect(shape(stepLecture(course, "b", "down"))).toBe("a1 b2 c2 d2 e4");
    expect(shape(stepLecture(course, "c", "up"))).toBe("a1 b1 c1 d2 e4");
    expect(shape(stepLecture(course, "d", "down"))).toBe("a1 b1 c2 d3 e4");
    expect(shape(stepLecture(course, "a", "up"))).toBe(shape(course));
    expect(shape(stepLecture(course, "e", "down"))).toBe("a1 b1 c2 d2 e5");
  });

  it("one save writes only what changed", () => {
    expect(orderChanges(course, stepLecture(course, "b", "up"))).toEqual([
      { id: "b", week: 1, order: 1 },
      { id: "a", week: 1, order: 2 },
    ]);
    expect(orderChanges(course, course)).toEqual([]);
  });

  it("says the place in words", () => {
    expect(placeWords(course, "d")).toBe("week 2, place 2 of 2");
  });

  it("a new or re-weeked lecture goes last in its week and the numbers rise with the week", () => {
    const added = placeAtEndOfWeek(course, "n", 1);
    expect(shape(added)).toBe("a1 b1 n1 c2 d2 e4");
    expect(added.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(orderChanges(course, added.filter((s) => s.id !== "n")).map((s) => s.id)).toEqual(["c", "d", "e"]);
    expect(shape(placeAtEndOfWeek(course, "n", 9))).toBe("a1 b1 c2 d2 e4 n9");
    expect(shape(placeAtEndOfWeek(course, "e", 1))).toBe("a1 b1 e1 c2 d2");
  });
});
