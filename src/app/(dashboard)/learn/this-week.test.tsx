// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThisWeek } from "./this-week";
import { sectionsAround, weekToShow } from "./this-week-logic";

const lesson = (n: number, state = "open", href: string | null = "/x") => ({ id: `l${n}`, title: `Lecture name ${n}`, number: n, href, state, hasVideo: true });
const week = (num: number, over = {}) => ({ num, status: "not-started", isCurrent: false, isFuture: false, done: 0, total: 1, lessons: [lesson(num)], materials: [], assignments: [], ...over });
const mod = { id: "m1", title: "Mood", sections: [...Array.from({ length: 9 }, (_, i) => ({ id: `s${i}`, num: `1.${i}`, title: `Part ${i}`, isTest: false })), { id: "t", num: "1.9", title: "Test", isTest: true }] } as never;

describe("Learn on a computer", () => {
  it("shows the week the class is in, else the week of the next lecture, else nothing", () => {
    expect(weekToShow({ weeks: [week(1), week(2, { isCurrent: true })], next: { week: 1 } } as never)?.num).toBe(2);
    expect(weekToShow({ weeks: [week(1), week(2, { isCurrent: true, lessons: [] })], next: { week: 1 } } as never)?.num).toBe(1);
    expect(weekToShow({ weeks: [week(1)], next: null } as never)).toBeNull();
  });
  it("shows six sections around the one being read, and never the test", () => {
    const ids = (now?: string) => sectionsAround(mod, now, {}).rows.map((r) => r.id);
    expect(ids("s4")).toEqual(["s3", "s4", "s5", "s6", "s7", "s8"]);
    expect(ids("s8")).toEqual(["s3", "s4", "s5", "s6", "s7", "s8"]);
    expect(ids("t")[0]).toBe("s0");
    expect(sectionsAround(mod, undefined, {}).total).toBe(9);
  });
  it("a locked lecture is not a link", () => {
    render(<ThisWeek lecturesHref="/courses" home={{ main: { weeks: [week(1, { isCurrent: true, lessons: [lesson(1, "done"), lesson(2, "later", null)] })], next: null }, learn: null, studyNext: null, studyOpen: false } as never} />);
    expect(screen.getByRole("link", { name: /Lecture name 1/ })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Lecture name 2/ })).toBeNull();
  });
});
