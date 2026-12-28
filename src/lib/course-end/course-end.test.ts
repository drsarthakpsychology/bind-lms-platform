import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { ClinicMySession, ClinicVisit, CourseRecord } from "@/lib/app-api/contract";
import { DELETE_PLAN } from "@/lib/people/removal";
import { DATA_GROUPS, LEFT_OUT_TABLES } from "./data-tables";
import { draftInternshipLetter, draftLetter, hoursLine } from "./letter";
import { layoutLetter, layoutRecord } from "./pdf";
import { recordedHours } from "./record";
import { hasBlank, letterKind, recordLines } from "./words";

const record: CourseRecord = {
  v: 1, name: "Asha Rao", roll: "VIBHA-000042", batch: "Cohort 2", from: "2026-11-05", to: "2027-02-22",
  cases: { done: 10, base: 8, extra: 2 }, attendance: { percent: 82, came: 41, counted: 50 }, assignments: { sent: 5, accepted: 4 },
  tests: { passed: Array.from({ length: 12 }, (_, i) => `A long module title, number ${i + 1}, about assessment`), total: 12, passMark: 80 },
  skills: Array.from({ length: 11 }, (_, i) => ({ name: `Skill with a long name ${i + 1}`, times: 1 })), madeOn: "2027-02-23",
};
const empty: CourseRecord = { ...record, roll: null, batch: null, from: null, to: null, cases: null, attendance: null, assignments: null, tests: null, skills: [] };
const said = (l: ReturnType<typeof layoutRecord>) => l.ops.flatMap((o) => (o.k === "text" ? [o] : []));
const DASH = /[\u2013\u2014]/;

describe("the record", () => {
  it("keeps the 8 and shows the extra beside it; a part with nothing saved is left out", () => {
    expect(recordLines(record).find((l) => l.label === "OPD cases")?.value).toBe("10 of 8 + 2 extra");
    expect(recordLines(empty)).toEqual([]);
  });
  it("fits one page with blank lines to sign, full or empty, and has no dashes", () => {
    for (const r of [record, empty]) {
      const l = layoutRecord(r);
      const lines = said(l);
      expect(lines.map((o) => o.value)).toEqual(expect.arrayContaining(["Name and signature", "Date"]));
      expect(lines.filter((o) => o.value !== "Name and signature" && o.value !== "Date" && !o.value.startsWith("Made on")).every((o) => o.y < 735)).toBe(true);
      expect(lines.some((o) => DASH.test(o.value))).toBe(false);
    }
    expect(said(layoutRecord(record)).map((o) => o.value).join(" ")).toContain("Skill with a long name 11");
  });
});

describe("the letter", () => {
  it("says only what is saved and never signs", () => {
    const full = draftLetter(record, { purpose: "a master's course", addressedTo: "The admissions office" });
    expect(full).toContain("saw 10 OPD cases, attended 82% of the sessions, sent 5 assignments and passed 12 of 12 module tests");
    const bare = draftLetter(empty, { purpose: "a job", addressedTo: "HR" });
    expect(bare).not.toMatch(/During the course|null|undefined/);
    expect(DASH.test(full + bare)).toBe(false);
    expect(said(layoutLetter("Asha Rao", full)).filter((o) => o.value === "Name and signature")).toHaveLength(1);
  });
  it("refuses what would be cut off or left out", () => {
    expect(() => layoutLetter("A", "A line of words here.\n".repeat(120))).toThrow(/longer than one page/);
    expect(() => layoutLetter("A", "नमस्ते")).toThrow(/cannot print/);
  });
});

describe("the internship letter", () => {
  const ask = { purpose: "my college file", addressedTo: "The principal" };
  it("has the heading, dates, hours and work done, and no recommendation and no attendance percent", () => {
    const l = draftInternshipLetter(record, ask, { opd: 1830, classes: 765, open: 0 });
    expect(l.split("\n")[0]).toBe("Internship letter");
    expect(l).toContain("internship of Asha Rao (roll number VIBHA-000042)");
    expect(l).toContain("Dates: 5 November 2026 to 22 February 2027.");
    // 30.5 and 12.75, each rounded down to half an hour.
    expect(l).toContain("Hours: 43 hours, 30.5 in the OPD and 12.5 in class, from the attendance record.");
    expect(l).toContain("Work done: Asha Rao saw 10 OPD cases, sent 5 assignments and passed 12 of 12 module tests.");
    expect(l).not.toMatch(/recommend|%|82/i);
    expect([hasBlank(l), letterKind(l), DASH.test(l)]).toEqual([false, "internship", false]);
  });
  it("marks a blank for what is not saved, and never a number in its place", () => {
    const l = draftInternshipLetter(empty, ask, null);
    for (const blank of ["[Write the first day]", "[Write the last day]", "Hours: [Write the hours]", "[Write the work done]"]) expect(l).toContain(blank);
    expect(hasBlank(l)).toBe(true);
    expect(hoursLine({ opd: 0, classes: 0, open: 0 })).toBe("Hours: [Write the hours]");
    expect(hoursLine({ opd: 60, classes: 0, open: 2 })).toBe("Hours: [Write the hours. The record has 1 hour, and no times for 2 more days or classes]");
  });
  it("a last day still to come is said as a plan", () => {
    expect(draftInternshipLetter({ ...record, madeOn: "2026-12-28" }, ask, null)).toContain("It runs until 22 February 2027.");
  });
  it("counts only time that was recorded: in and out, and says how many have none", () => {
    const s = (id: string, status: string, minutes: number | null, batch: string | null = null) => ({ id, batch, my: { status, minutes, inAt: ["present", "late", "no_scan_out"].includes(status) ? "x" : null } }) as unknown as ClinicMySession;
    const v = (sessionId: string | null, log: { absent: boolean } | null) => ({ sessionId, log }) as unknown as ClinicVisit;
    const sessions = [s("1", "present", 120), s("2", "late", 90, "morning"), s("3", "no_scan_out", null), s("4", "absent", null), s("5", "on_leave", null), s("6", "upcoming", null, "morning")];
    expect(recordedHours(sessions, [v("2", { absent: false }), v("6", { absent: false }), v("7", { absent: true }), v(null, null)])).toEqual({ opd: 90, classes: 120, open: 2 });
  });
  it("prints under its own name with one blank line to sign; the recommendation keeps its own", () => {
    const l = layoutLetter("Asha Rao", draftInternshipLetter(record, ask, { opd: 60, classes: 60, open: 0 }));
    expect(l.title).toBe("Internship letter, Asha Rao");
    expect(said(l).filter((o) => o.value === "Name and signature")).toHaveLength(1);
    const rec = draftLetter(record, ask);
    expect(letterKind(rec)).toBe("recommendation");
    expect(layoutLetter("Asha Rao", rec).title).toBe("Letter of recommendation, Asha Rao");
  });
});

describe("the data copy covers what is kept", () => {
  it("leaves out the parent's name, phone number and scan", () => {
    const only = DATA_GROUPS.flatMap((g) => g.tables).find((t) => t.table === "parent_consents")!.only!;
    expect(only).toContain("signed_on");
    expect(only.filter((c) => /name|phone|file/.test(c))).toEqual([]);
  });
  it("every table that an account delete clears is in the file, or named as left out", () => {
    const inFile = new Set(DATA_GROUPS.flatMap((g) => g.tables.map((t) => t.table)));
    const missing = [...new Set(DELETE_PLAN.map((s) => s.table))].filter((t) => !inFile.has(t) && !LEFT_OUT_TABLES.includes(t));
    expect(missing).toEqual([]);
  });
});
