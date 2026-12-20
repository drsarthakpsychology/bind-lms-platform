/**
 * OPD, students answer once (owner, 20 Dec 2026): the plan carries every
 * published OPD day (whole schedule calendar and list) and the choices lock;
 * the app reads both and an older server's answer still reads as before.
 */
import { screen } from "@testing-library/react-native";
import * as React from "react";

import { readMyPlan } from "@/clinic/plan";
import { WholeSchedule } from "@/clinic/whole-schedule";
import { opdFirst, opdLast } from "@/clinic/screens/availability";
import { render } from "./utils";

const base = {
  status: "scheduled",
  upcoming: [],
  cases: { done: 0, offline: 0, required: 7, remaining: 7 },
  papers: { due: 0, overdue: 0, changes: 0 },
  updates: [],
  availability: { shift: "morning", away: [], blocked: [], canEdit: false, canEditDetails: false, editableFrom: "2026-12-24", openDates: ["2026-12-22", "2026-12-24", "2027-03-31"] },
};

describe("OPD answered once", () => {
  it("reads the whole schedule and the lock; an older server's plan has neither", () => {
    const p = readMyPlan({ ...base, availability: { ...base.availability, locked: true }, schedule: [{ date: "2027-01-05", batch: "evening", done: false }, { date: "2026-12-21", batch: "morning", done: true }, { date: "bad", batch: "x" }] })!;
    expect(p.availability.locked).toBe(true);
    expect(p.schedule).toEqual([
      { date: "2026-12-21", batch: "morning", done: true },
      { date: "2027-01-05", batch: "evening", done: false },
    ]);
    const old = readMyPlan(base)!;
    expect(old.schedule).toBeUndefined();
    expect(old.availability.locked).toBeUndefined();
  });

  it("a stretch is picked inside the cohort's OPD dates, from the first date that can change", () => {
    expect(opdFirst(base.availability)).toBe("2026-12-24");
    expect(opdLast(base.availability)).toBe("2027-03-31");
  });

  it("shows every OPD day in a calendar and a list", async () => {
    await render(
      <WholeSchedule
        today="2026-12-22"
        days={[
          { date: "2026-12-21", batch: "morning", done: true },
          { date: "2027-01-05", batch: "evening", done: false },
        ]}
      />,
    );
    expect(screen.getByText("All your OPD days")).toBeTruthy();
    expect(screen.getByText("December 2026")).toBeTruthy();
    expect(screen.getByText("January 2027")).toBeTruthy();
    expect(screen.getByTestId("opd-whole-2027-01-05")).toBeTruthy();
    expect(screen.getByText("Morning, done")).toBeTruthy();
  });
});
