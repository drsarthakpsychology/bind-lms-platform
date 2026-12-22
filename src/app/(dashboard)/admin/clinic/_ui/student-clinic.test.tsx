// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ClinicStudentDetail } from "@/lib/clinic/types";
import { StudentClinic } from "./student-clinic";
import { studentClinicCsv, visitWords } from "./tracker-logic";

const d = {
  v: 1,
  cohortId: "c1",
  row: {
    userId: "u1",
    name: "=Asha, Rao",
    roll: "VB-7",
    batch: "morning",
    attendance: { required: 10, attended: 8, late: 1, onLeave: 0, absent: 2, noScanOut: 0, present: 7, leftEarly: 0, percent: 80, minutes: 300, counted: 10, countedPresent: 8 },
    leave: { allowance: 5, used: 2, pending: 1, left: 2 },
    cases: { base: 20, extras: [{ count: 2, note: null, at: "2026-12-01" }], total: 22, done: 4, pending: 0 },
    visits: { planned: 6, done: 2, absent: 0, missed: 1, due: 1 },
  },
  sessions: [],
  leave: [],
  visits: [
    { assignmentId: "a1", date: "2026-12-06", batch: "morning", start: null, end: null, sessionId: null, state: "done", log: { cases: 3, absent: false, note: null } },
    { assignmentId: "a2", date: "2026-12-13", batch: "morning", start: null, end: null, sessionId: null, state: "due", log: null },
  ],
  allowanceLog: [],
} as unknown as ClinicStudentDetail;

describe("StudentClinic (the Clinic tab of a student's page)", () => {
  it("shows attendance, leaves, cases and each OPD day", () => {
    render(<StudentClinic d={d} />);
    expect(screen.getByText("80%")).toBeTruthy();
    expect(screen.getByText("2 leaves left of 5, 1 waiting")).toBeTruthy();
    expect(screen.getByText("4 of 22, 2 cases added")).toBeTruthy();
    expect(screen.getByText("Cases not sent")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Change leaves" }).getAttribute("href")).toBe("/admin/clinic/allowances?cohort=c1&student=u1");
  });

  it("offers the other cohorts only when there is more than one", () => {
    const { rerender } = render(<StudentClinic d={d} cohorts={[{ id: "c1", name: "Cohort 1", href: "/a" }]} />);
    expect(screen.queryByRole("navigation", { name: "Cohort" })).toBeNull();
    rerender(<StudentClinic d={d} cohorts={[{ id: "c1", name: "Cohort 1", href: "/a" }, { id: "c2", name: "Cohort 2", href: "/b" }]} />);
    const nav = within(screen.getByRole("navigation", { name: "Cohort" }));
    expect(nav.getByRole("link", { name: "Cohort 1" }).getAttribute("aria-current")).toBe("page");
    expect(nav.getByRole("link", { name: "Cohort 2" }).getAttribute("href")).toBe("/b");
  });

  it("says each OPD day in plain words", () => {
    expect(visitWords({ state: "done", log: { cases: 1, absent: false, note: null } })).toBe("1 case");
    expect(visitWords({ state: "missed", log: null })).toBe("Missed, counted as a leave");
    expect(visitWords({ state: "upcoming", log: null })).toBe("Coming up");
  });

  it("the download keeps formulas out of the spreadsheet", () => {
    const csv = studentClinicCsv(d);
    expect(csv).toContain(`Name,"'=Asha, Rao"`);
    expect(csv).toContain("Attendance %,80");
    expect(csv).toContain("2026-12-06,Morning,3 cases,3");
    expect(csv).toContain("2026-12-13,Morning,Count due,");
  });
});
