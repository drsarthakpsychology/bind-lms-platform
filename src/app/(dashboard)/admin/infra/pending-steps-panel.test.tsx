// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { stepsSummary } from "@/lib/ops/pending-steps-words";
import { PendingStepsPanel } from "./pending-steps-panel";

const base = { checkedAt: "2026-12-13T00:00:00.000Z" };
const steps = [
  { id: "attendance", title: "Attendance tracking", turnsOn: "Start and stop tracking for each session.", state: "waiting" as const, canCheck: true },
  { id: "lab-work", title: "Lab runs", turnsOn: "The teacher's lab work page.", state: "applied" as const, canCheck: true },
  { id: "lecture-tasks", title: "Lecture tasks", turnsOn: "Tasks under a lecture.", state: "unknown" as const, canCheck: true },
];

describe("Database updates panel", () => {
  it("says how many are waiting, in plain words", () => {
    expect(stepsSummary(steps)).toMatch(/^1 update is waiting/);
    expect(stepsSummary(steps.slice(1))).toMatch(/could not be checked just now/);
    expect(stepsSummary([steps[1]!])).toMatch(/Nothing is waiting/);
    expect(stepsSummary([steps[1]!, { state: "unknown", canCheck: false }, { state: "unknown", canCheck: false }])).toBe("2 updates cannot be checked from here.");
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
  it("a step that cannot be checked says so, with what to do", () => {
    render(<PendingStepsPanel data={{ ...base, steps: [{ id: "phone-abroad", title: "Phone numbers from abroad", turnsOn: "Numbers with a country code.", state: "unknown", canCheck: false, note: "This one cannot be checked from here. Paste the file if it is not done yet." }], waiting: 0 }} />);
    expect(screen.getByText(/Paste the file if it is not done yet/)).toBeInTheDocument();
  });
  it("a failed check says so", () => {
    render(<PendingStepsPanel data={null} />);
    expect(screen.getByText(/Could not check the database updates/)).toBeInTheDocument();
  });
});
