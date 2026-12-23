import { describe, expect, it } from "vitest";
import type { AssignmentRow } from "@/lib/app-api/contract";
import { dueItems } from "./due";

const NOW = Date.parse("2026-12-23T06:00:00Z");
const at = (days: number) => new Date(NOW + days * 86_400_000).toISOString();
const row = (id: string, over: Partial<AssignmentRow> = {}): AssignmentRow => ({ id, lessonId: `l-${id}`, courseId: "c", title: id, lessonTitle: "Lecture", week: 1, dueAt: null, status: "not_started", score: null, state: "not_done", ...over });

describe("assignments on Today", () => {
  it("puts open work soonest first with late ones marked, then sent, then fresh marks", () => {
    const got = dueItems(
      [row("marked", { state: "accepted", status: "graded", checkedAt: at(-2) }), row("none"), row("soon", { dueAt: at(1) }), row("late", { dueAt: at(-1) }), row("sent", { state: "sent", status: "submitted" })],
      NOW,
    );
    expect(got.map((x) => [x.id, x.group, x.late])).toEqual([["late", "todo", true], ["soon", "todo", false], ["none", "todo", false], ["sent", "sent", false], ["marked", "checked", false]]);
  });

  it("drops old marks and long closed work, and is empty when there is nothing", () => {
    expect(dueItems([row("old", { state: "accepted", checkedAt: at(-20) }), row("shut", { closed: true, dueAt: at(-20) })], NOW)).toEqual([]);
    expect(dueItems([row("justShut", { closed: true, dueAt: at(-2) })], NOW)).toHaveLength(1);
    expect(dueItems([], NOW)).toEqual([]);
  });
});
