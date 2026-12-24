import { describe, expect, it } from "vitest";

import { doubtQueue, doubtViewOf, keepQuery, placeIn } from "./queue";

const d = (id: string, o: Partial<{ kind: "doubt" | "complaint"; status: "open" | "solved" | "hidden"; replies: number; lastReplyBy: "student" | "faculty" | null; title: string; author: string }> = {}) => ({ id, kind: "doubt" as const, status: "open" as const, replies: 0, title: `Doubt ${id}`, author: "Asha", topic: null, ...o });

describe("queue", () => {
  it("finds the neighbours of an item", () => {
    expect(placeIn(["a", "b", "c"], "b")).toEqual({ index: 1, total: 3, prevId: "a", nextId: "c" });
    expect(placeIn(["a", "b", "c"], "a").prevId).toBeNull();
    expect(placeIn(["a", "b", "c"], "c").nextId).toBeNull();
  });

  it("an item the filter dropped (it was just answered) still has a next: the top of the list", () => {
    expect(placeIn(["a", "b"], "gone")).toEqual({ index: -1, total: 2, prevId: null, nextId: "a" });
    expect(placeIn([], "gone").nextId).toBeNull();
  });

  it("keeps the list's filters in the address and drops empty ones", () => {
    expect(keepQuery({ view: "open", cohort: "", q: null, status: "solved" })).toBe("?view=open&status=solved");
    expect(keepQuery({})).toBe("");
  });

  it("doubt views: waiting (concerns first, and where the student wrote back), concerns, all doubts; search and status narrow the chosen one", () => {
    const items = [d("1", { kind: "complaint" }), d("2"), d("3", { replies: 2, lastReplyBy: "faculty" }), d("6", { replies: 2, lastReplyBy: "student" }), d("4", { status: "solved", replies: 1, title: "Fees" }), d("5", { kind: "complaint", status: "hidden" })];
    expect(doubtQueue(items, { view: "concerns" }).list.map((x) => x.id)).toEqual(["1"]);
    expect(doubtQueue(items, { view: "open" }).list.map((x) => x.id)).toEqual(["1", "2", "6"]);
    expect(doubtQueue(items, { view: "all" }).list.map((x) => x.id)).toEqual(["2", "3", "6", "4"]);
    expect(doubtQueue(items, { view: "all", q: "fee" }).list.map((x) => x.id)).toEqual(["4"]);
    expect(doubtQueue(items, { view: "all", status: "solved" }).list.map((x) => x.id)).toEqual(["4"]);
    expect(doubtQueue(items, { view: "all" })).toMatchObject({ concerns: 1, open: 3 });
    expect(doubtViewOf("nonsense")).toBe("open");
  });
});

describe("Answer looks wrong", () => {
  it("lists open ones only", () => {
    const row = (id: string, status: "open" | "solved", wrong?: boolean) => ({ id, kind: "doubt" as const, status, replies: 0, title: "t", author: "a", place: { wrong } });
    expect(doubtQueue([row("1", "open", true), row("2", "solved", true), row("3", "open")], { view: "wrong" }).list.map((d) => d.id)).toEqual(["1"]);
  });
});
