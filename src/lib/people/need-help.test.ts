import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { DEFAULT_ATTENDANCE_MIN, minOf } from "@/lib/clinic/attendance-min";
import { attendanceTag, casesBehind, casesTag, draftFor, lastMessaged, messagedLine, NEED_HELP_DRAFTS, quietTag, sortNeedHelp, type OpdDay } from "./need-help";

const NOW = Date.parse("2026-12-23T06:00:00Z");
const ago = (days: number) => new Date(NOW - days * 86_400_000).toISOString();
const day = (id: string, date: string, state = "missed", extra?: boolean): OpdDay => ({ assignmentId: id, date, state, extra });

describe("need help rules", () => {
  it("uses the batch's attendance rule when saved, else the certificate default", () => {
    expect(minOf({})).toBe(DEFAULT_ATTENDANCE_MIN);
    expect(minOf({ attendance_min: 60 })).toBe(60);
    expect(minOf({ attendance_min: 900 })).toBe(80);
    expect(attendanceTag(77, minOf({}))).toBe("Attendance 77%, needs 80%");
    expect(attendanceTag(75, 75)).toBeNull();
    expect(attendanceTag(null, 75)).toBeNull();
  });

  it("counts a week without opening, and a never opened account only after a week", () => {
    expect(quietTag(ago(6), ago(40), NOW)).toBeNull();
    expect(quietTag(ago(12), ago(40), NOW)).toBe("Not opened for 12 days");
    expect(quietTag(null, ago(2), NOW)).toBeNull();
    expect(quietTag(null, ago(8), NOW)).toBe("Never opened");
  });

  const base = { today: "2026-12-23", perVisit: 2, total: 8 as number | null, done: 0, waiting: new Set<string>() };

  it("asks only for the days already given, never for all 8", () => {
    const visits = [day("a", "2026-12-20", "done"), day("b", "2026-12-21"), day("c", "2026-12-28", "upcoming")];
    expect(casesBehind({ ...base, visits, done: 2 })).toBe(2);
    expect(casesBehind({ ...base, visits, done: 4 })).toBe(0);
    expect(casesBehind({ ...base, visits: [day("c", "2026-12-28", "upcoming")] })).toBe(0);
  });

  it("leaves out today, approved leave, extra days and cases waiting for the admin", () => {
    const visits = [day("t", "2026-12-23", "today"), day("l", "2026-12-18", "on_leave"), day("x", "2026-12-19", "missed", true), day("w", "2026-12-21", "due")];
    expect(casesBehind({ ...base, visits, waiting: new Set(["w"]) })).toBe(0);
    expect(casesBehind({ ...base, visits })).toBe(2);
  });

  it("never asks for more than the student's own total", () => {
    const visits = [1, 2, 3, 4, 5, 6].map((n) => day(`d${n}`, `2026-12-0${n}`));
    expect(casesBehind({ ...base, visits, done: 8 })).toBe(0);
    expect(casesBehind({ ...base, visits, total: null, done: 8 })).toBe(4);
    expect(casesBehind({ ...base, visits, total: 0 })).toBe(0);
    expect(casesTag(1)).toBe("1 OPD case behind");
  });

  it("puts the most reasons first", () => {
    const s = (name: string, n: number) => ({ id: name, name, email: "", rollNumber: null, cohorts: [], reasons: Array.from({ length: n }, () => ({ key: "quiet" as const, label: "x" })) });
    expect(sortNeedHelp([s("B", 1), s("C", 2), s("A", 1)]).map((x) => x.name)).toEqual(["C", "A", "B"]);
  });

  it("remembers who was written to, for 3 days, and puts them last", () => {
    expect(messagedLine(ago(0), NOW)).toBe("Messaged today");
    expect(messagedLine(ago(1), NOW)).toBe("Messaged yesterday");
    expect(messagedLine(ago(3), NOW)).toBe("Messaged 3 days ago");
    expect(messagedLine(ago(4), NOW)).toBeUndefined();
    expect(messagedLine(null, NOW)).toBeUndefined();
    const s = (name: string, messaged?: string) => ({ id: name, name, email: "", rollNumber: null, cohorts: [], reasons: [{ key: "quiet" as const, label: "x" }], ...(messaged ? { messaged } : {}) });
    expect(sortNeedHelp([s("A", "Messaged today"), s("B")]).map((x) => x.name)).toEqual(["B", "A"]);
  });

  it("a message to nearly everyone is news, not a word to one student", () => {
    const row = (user_id: string, batch_id: string | null, d: number) => ({ user_id, batch_id, created_at: ago(d) });
    const all = Array.from({ length: 10 }, (_, i) => row(`s${i}`, "news", 0));
    const got = lastMessaged([...all, row("s1", "m1", 2), row("s1", "m2", 1), row("s2", null, 1)], 12);
    expect([...got]).toEqual([["s1", ago(1)]]);
  });

  it("a ready text for the one reason, with their number; neutral when there are more", () => {
    expect(draftFor([{ key: "attendance", label: "Attendance 72%, needs 80%" }]).text).toBe("Your attendance is 72%. You need 80%. Can we talk?");
    expect(draftFor([{ key: "cases", label: "1 OPD case behind" }]).text).toContain("1 OPD case behind");
    expect(draftFor([{ key: "quiet", label: "Never opened" }]).text).toContain("not opened VIBHA yet");
    expect(draftFor([{ key: "quiet", label: "Not opened for 9 days" }, { key: "cases", label: "2 OPD cases behind" }])).toBe(NEED_HELP_DRAFTS.mixed);
  });
});
