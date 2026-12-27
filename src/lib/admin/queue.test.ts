import { describe, expect, it } from "vitest";

import { byStudent, doubtQueue, doubtViewOf, keepQuery, oldestFirstWhenWaiting, placeIn, rowTitle } from "./queue";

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

describe("the list of what waits", () => {
  const at = (id: string, waitingSince: string, o: Parameters<typeof d>[1] = {}) => ({ ...d(id, o), waitingSince });
  const items = [at("new", "2026-12-26"), at("old", "2026-12-20"), at("concern", "2026-12-25", { kind: "complaint", title: "My teacher shouts" }), at("done", "2026-12-01", { kind: "complaint", status: "solved" })];
  it("concerns first, then the longest wait; one kind can be shown alone", () => {
    expect(doubtQueue(items, { view: "open" }).list.map((x) => x.id)).toEqual(["concern", "old", "new"]);
    expect(doubtQueue(items, { view: "open", kind: "doubt" }).list.map((x) => x.id)).toEqual(["old", "new"]);
  });
  it("the number on Private concerns is the ones waiting, as on Today; answered ones stand under them", () => {
    const r = doubtQueue(items, { view: "concerns" });
    expect(r.concerns).toBe(1);
    expect(r.list.map((x) => x.id)).toEqual(["concern", "done"]);
  });
  it("a private concern never shows its words, and a search does not find them", () => {
    expect(rowTitle(items[2]!)).toBe("Private concern");
    expect(rowTitle(items[0]!)).toBe("Doubt new");
    expect(doubtQueue(items, { view: "open", q: "shouts" }).list).toEqual([]);
    expect(doubtQueue(items, { view: "concerns", q: "asha" }).list).toHaveLength(2);
  });
  it("hand-ins to check start with the longest wait; other lists stay newest first", () => {
    const s = [{ submitted_at: "2026-12-26" }, { submitted_at: "2026-12-20" }];
    expect(oldestFirstWhenWaiting(s, "pending").map((x) => x.submitted_at)).toEqual(["2026-12-20", "2026-12-26"]);
    expect(oldestFirstWhenWaiting(s, undefined)).toEqual(s);
  });
});

describe("Answer looks wrong", () => {
  it("lists open ones only", () => {
    const row = (id: string, status: "open" | "solved", wrong?: boolean) => ({ id, kind: "doubt" as const, status, replies: 0, title: "t", author: "a", place: { wrong } });
    expect(doubtQueue([row("1", "open", true), row("2", "solved", true), row("3", "open")], { view: "wrong" }).list.map((d) => d.id)).toEqual(["1"]);
  });
});

describe("many questions of one student", () => {
  it("stand together where the first would stand: a private concern on top, then the newest first", () => {
    const q = (id: string, authorId: string, waitingSince: string, o: Parameters<typeof d>[1] = {}) => ({ ...d(id, o), authorId, waitingSince });
    const { list } = doubtQueue([q("1", "r", "2026-12-20"), q("2", "k", "2026-12-21"), q("3", "r", "2026-12-22"), q("4", "r", "2026-12-21", { kind: "complaint" })], { view: "open" });
    expect(byStudent(list).map((g) => g.map((x) => x.id))).toEqual([["4", "3", "1"], ["2"]]);
  });
});
