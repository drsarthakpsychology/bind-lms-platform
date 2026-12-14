import { describe, expect, it } from "vitest";
import { dueLine, groupTasks, indiaTime, marksLine, PILL_LABELS, pillState } from "@/lib/course/task-words";

describe("task words", () => {
  it("due line in India time", () => {
    expect(dueLine("2026-12-16T12:30:00Z")).toBe("Due 16 Dec, 6:00 pm");
    expect(indiaTime("2026-12-15T20:15:00Z")).toBe("16 Dec, 1:45 am");
    expect(dueLine(null)).toBeNull();
    expect(dueLine("not a date")).toBeNull();
  });

  it("pill states", () => {
    expect(pillState("not_done", {})).toBe("not_done");
    expect(pillState("not_done", { closed: true })).toBe("closed");
    expect(pillState("sent", { isLate: true })).toBe("sent_late");
    expect(pillState("redo", { isLate: true })).toBe("redo");
    expect(PILL_LABELS.redo).toBe("Do it again");
  });

  it("no dashes in any student label", () => {
    for (const l of Object.values(PILL_LABELS)) expect(l).not.toMatch(/[–—]/);
  });

  it("marks only when the task has marks and some are given", () => {
    expect(marksLine(8, 10)).toBe("8 of 10 marks");
    expect(marksLine(null, 10)).toBeNull();
    expect(marksLine(8, null)).toBeNull();
    expect(marksLine(0, 10)).toBe("0 of 10 marks");
  });

  it("groups: Do it again, To do (soonest due first, no due time last), Sent, Accepted, Closed", () => {
    const rows = [
      { id: "a", state: "not_done" as const, dueAt: null },
      { id: "b", state: "sent" as const, dueAt: null },
      { id: "c", state: "not_done" as const, dueAt: "2026-12-20T00:00:00Z" },
      { id: "d", state: "redo" as const, dueAt: null },
      { id: "e", state: "accepted" as const, dueAt: null },
      { id: "f", state: "not_done" as const, dueAt: "2026-12-16T00:00:00Z" },
      { id: "g", state: "rejected" as const, dueAt: null },
    ];
    const g = groupTasks(rows);
    expect(g.map((x) => x.group)).toEqual(["redo", "todo", "sent", "done", "closed"]);
    expect(g[1].rows.map((r) => r.id)).toEqual(["f", "c", "a"]);
  });
});
