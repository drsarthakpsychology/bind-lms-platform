import { describe, expect, it } from "vitest";
import { pickContinue, type ContinueInput } from "./next-step";

const base: ContinueInput = { lecture: null, study: null, weakest: null, dailyCase: false };
const lecture = { title: "Lecture 3", href: "/courses/c/lessons/3", week: 2, number: 3, kind: "lesson" as const, started: true };
const study = { kind: "read", label: "Read 1.2 Mood", href: "/study/depression/1-2", module: "Depression", resumed: true };

describe("pickContinue", () => {
  it("puts a due re-test first", () => {
    expect(pickContinue({ ...base, lecture, study: { ...study, kind: "retest", label: "Re-test: Depression" } }).kind).toBe("retest");
  });

  it("resumes a lecture stopped part-way first", () => {
    const s = pickContinue({ ...base, lecture: { ...lecture, midway: true }, study });
    expect(s).toMatchObject({ kind: "lecture", cta: "Resume", eyebrow: "Continue watching", meta: "Week 2 · Lecture 3" });
  });

  it("then Study, where the student stopped, before a new lecture", () => {
    expect(pickContinue({ ...base, lecture, study })).toMatchObject({ kind: "study", cta: "Continue", href: study.href });
    expect(pickContinue({ ...base, lecture: { ...lecture, started: false }, study }).kind).toBe("study");
  });

  it("then the next lecture: Up next once the course has begun, Start here before", () => {
    const fresh = { ...study, resumed: false };
    expect(pickContinue({ ...base, lecture, study: fresh })).toMatchObject({ kind: "lecture", eyebrow: "Up next", cta: "Watch" });
    expect(pickContinue({ ...base, lecture: { ...lecture, started: false }, study: fresh })).toMatchObject({ eyebrow: "Start here", cta: "Watch" });
    expect(pickContinue({ ...base, study: fresh })).toMatchObject({ kind: "study", eyebrow: "Start studying" });
  });

  it("an assignment is never mistaken for a lecture in progress", () => {
    const a = { ...lecture, kind: "assignment" as const, midway: true };
    expect(pickContinue({ ...base, lecture: a, study }).kind).toBe("study");
    expect(pickContinue({ ...base, lecture: a }).kind).toBe("assignment");
  });

  it("no small counts and no how-to text in the card", () => {
    const steps = [
      pickContinue({ ...base, weakest: { title: "Bipolar", href: "/x" } }),
      pickContinue({ ...base, dailyCase: true }),
    ];
    for (const s of steps) expect(`${s.title} ${s.meta}`).not.toMatch(/\b(ten|\d+) questions|as few clues/i);
  });

  it("falls back to the weakest topic, then the daily case, then lectures", () => {
    expect(pickContinue({ ...base, study: { ...study, kind: "done" }, weakest: { title: "Bipolar", href: "/x" } }).kind).toBe("weak");
    expect(pickContinue({ ...base, dailyCase: true }).href).toBe("/practice/daily?from=/dashboard");
    expect(pickContinue(base).href).toBe("/courses");
  });
});

import { pickUpNext } from "./next-step";
describe("pickUpNext (new Home)", () => {
  const lecture = { title: "Mood and affect", href: "/courses/c/lessons/l", week: 1, number: 2, kind: "lesson" as const, started: true };
  const study = { kind: "read", label: "Read 0.1 The interview", href: "/study/m/s", module: "The interview", resumed: true };
  const weakest = { title: "Statistics", href: "/prep/statistics" };
  it("never repeats the hero and stops at three", () => {
    const input = { lecture, study, weakest, dailyCase: true };
    const hero = pickContinue(input);
    expect(hero.kind).toBe("study");
    const rows = pickUpNext(input, hero);
    expect(rows.map((r) => r.kind)).toEqual(["lecture", "weak", "daily"]);
  });
  it("is empty when nothing else is open", () => {
    const input = { lecture: null, study: null, weakest: null, dailyCase: false };
    expect(pickUpNext(input, pickContinue(input))).toEqual([]);
  });
  it("skips a finished Study course", () => {
    const input = { lecture, study: { ...study, kind: "done" }, weakest: null, dailyCase: false };
    expect(pickUpNext(input, pickContinue(input))).toEqual([]);
  });
});

import { pickTasksRow, taskCounts } from "./next-step";
describe("Tasks row (Home)", () => {
  it("is hidden when nothing is open", () => {
    expect(pickTasksRow(null)).toBeNull();
    expect(pickTasksRow(taskCounts([{ state: "sent", dueAt: null }, { state: "accepted", dueAt: null }, { state: "rejected", dueAt: null }]))).toBeNull();
  });
  it("Do it again comes first", () => {
    const t = taskCounts([{ state: "not_done", dueAt: "2026-12-16T12:30:00Z" }, { state: "redo", dueAt: null }]);
    expect(t).toEqual({ redo: 1, todo: 1, soonestDue: "2026-12-16T12:30:00.000Z" });
    expect(pickTasksRow(t)).toEqual({ kind: "tasks", title: "Tasks", meta: "Do it again", href: "/assignments" });
  });
  it("else the soonest due time in India time, with no counts", () => {
    const t = taskCounts([{ state: "not_done", dueAt: "2026-12-20T12:30:00Z" }, { state: "not_done", dueAt: "2026-12-16T12:30:00Z" }, { state: "not_done", dueAt: null }]);
    const row = pickTasksRow(t)!;
    expect(row.meta).toBe("Next due 16 Dec, 6:00 pm");
    expect(`${row.title} ${row.meta}`).not.toMatch(/\b\d+ tasks?\b/);
    expect(pickTasksRow(taskCounts([{ state: "not_done", dueAt: null }]))!.meta).toBe("To do");
  });
  it("the hero calls an open task a task", () => {
    const a = { title: "Lecture 3", href: "/courses/c/lessons/3?tab=assignment", week: 2, number: null, kind: "assignment" as const, started: true };
    expect(pickContinue({ lecture: a, study: null, weakest: null, dailyCase: false }).meta).toBe("Week 2 task");
  });
});
