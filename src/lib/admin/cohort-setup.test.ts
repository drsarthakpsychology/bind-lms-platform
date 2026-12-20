import { describe, expect, it } from "vitest";

import { cohortSetup, setupSummary } from "./cohort-setup";

const base = { cohortId: "c1", members: 0, lecturesShared: 0, lecturesInCourse: 12, startsOn: null, clinic: null };

describe("cohort set up checklist", () => {
  it("a new cohort: three lines, none done, the first is the next step", () => {
    const lines = cohortSetup(base);
    expect(lines.map((l) => [l.id, l.done])).toEqual([["members", false], ["lectures", false], ["dates", false]]);
    expect(setupSummary(lines)).toMatchObject({ done: 0, total: 3 });
    expect(setupSummary(lines).next?.href).toBe("/admin/cohorts/c1?tab=members");
  });

  it("clinic lines say how many students are still missing and open the right screen with the cohort picked", () => {
    const lines = cohortSetup({ ...base, members: 150, lecturesShared: 12, startsOn: "2027-01-04", clinic: { students: 150, withBatch: 110, withLeaves: 150, withCases: 0, seatsSet: false, teams: 0, timetableSlots: 3 } });
    const by = Object.fromEntries(lines.map((l) => [l.id, l]));
    expect(by.batch).toMatchObject({ done: false, detail: "110 of 150 students have a time of day", href: "/admin/clinic/teams?cohort=c1&show=nobatch" });
    expect(by.leaves).toMatchObject({ done: true, detail: "All 150 students have leaves set", href: "/admin/clinic/allowances?cohort=c1" });
    expect(by.cases.done).toBe(false);
    expect(by.timetable).toMatchObject({ done: true, detail: "3 weekly sessions" });
    expect(by.seats.href).toBe("/admin/clinic/opd?cohort=c1");
    expect(setupSummary(lines)).toMatchObject({ done: 5, total: 9 });
    expect(setupSummary(lines).next?.id).toBe("batch");
  });

  it("a part that could not be read is left out, never shown as not done", () => {
    const lines = cohortSetup({ ...base, members: 3, clinic: { students: 3, withBatch: 3, withLeaves: 3, withCases: 3, seatsSet: null, teams: null, timetableSlots: null } });
    expect(lines.map((l) => l.id)).toEqual(["members", "lectures", "dates", "leaves", "batch", "cases"]);
  });

  it("everything done leaves no next step", () => {
    const lines = cohortSetup({ ...base, members: 2, lecturesShared: 12, startsOn: "2027-01-04", clinic: { students: 2, withBatch: 2, withLeaves: 2, withCases: 2, seatsSet: true, teams: 1, timetableSlots: 1 } });
    expect(setupSummary(lines)).toEqual({ done: 9, total: 9, next: null });
  });
});
