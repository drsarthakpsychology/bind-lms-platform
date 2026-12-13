// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PendingStepsPanel, stepsLine } from "./pending-steps-panel";

const base = { checkedAt: "2026-12-13T00:00:00.000Z" };
const steps = [
  { id: "attendance", title: "Attendance tracking", turnsOn: "Start and stop tracking for each session.", state: "waiting" as const },
  { id: "lab-work", title: "Lab runs", turnsOn: "The teacher's lab work page.", state: "applied" as const },
  { id: "lecture-tasks", title: "Lecture tasks", turnsOn: "Tasks under a lecture.", state: "unknown" as const },
];

describe("Database updates panel", () => {
  it("says how many are waiting, in plain words", () => {
    expect(stepsLine({ steps, waiting: 1 })).toMatch(/^1 update is waiting/);
    expect(stepsLine({ steps: steps.slice(1), waiting: 0 })).toMatch(/could not be checked/);
    expect(stepsLine({ steps: [steps[1]!], waiting: 0 })).toMatch(/Nothing is waiting/);
  });
  it("lists each step with its state; file names only when given", () => {
    render(<PendingStepsPanel data={{ ...base, steps, waiting: 1 }} />);
    expect(screen.getByRole("heading", { name: "Database updates" })).toBeInTheDocument();
    expect(screen.getByText("Waiting")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.getByText("Could not check")).toBeInTheDocument();
    expect(screen.queryByText(/\.sql/)).toBeNull();
  });
  it("shows the file for a Super Admin's answer", () => {
    render(<PendingStepsPanel data={{ ...base, steps: [{ ...steps[0]!, file: "2026_12_06_attendance_tracking.sql" }], waiting: 1 }} />);
    expect(screen.getByText("File: 2026_12_06_attendance_tracking.sql")).toBeInTheDocument();
  });
  it("a failed check says so", () => {
    render(<PendingStepsPanel data={null} />);
    expect(screen.getByText(/Could not check the database updates/)).toBeInTheDocument();
  });
});
