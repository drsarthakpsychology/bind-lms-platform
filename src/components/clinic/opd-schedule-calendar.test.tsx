// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OpdScheduleCalendar } from "./opd-schedule-calendar";

describe("my whole OPD schedule", () => {
  it("shows every OPD day in a month calendar and a list, done days marked", () => {
    const { container } = render(
      <OpdScheduleCalendar
        today="2026-12-22"
        days={[
          { date: "2027-01-05", batch: "evening", done: false },
          { date: "2026-12-21", batch: "morning", done: true },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { name: "All your OPD days" })).toBeTruthy();
    expect(screen.getByRole("table", { name: "December 2026" })).toBeTruthy();
    expect(screen.getByRole("table", { name: "January 2027" })).toBeTruthy();
    expect(screen.getByLabelText("Mon 21 Dec, morning, done")).toBeTruthy();
    expect(container.textContent).toMatch(/Tue 5 Jan\s*Evening/);
    expect(container.textContent).not.toMatch(/[\u2013\u2014]/);
  });
  it("shows nothing with no days", () => {
    const { container } = render(<OpdScheduleCalendar today="2026-12-22" days={[]} />);
    expect(container.textContent).toBe("");
  });
});
