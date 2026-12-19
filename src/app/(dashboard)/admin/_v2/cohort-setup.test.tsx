// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SetupChecklist } from "./cohorts";
import { cohortSetup } from "@/lib/admin/cohort-setup";

describe("cohort Set up checklist", () => {
  const input = { cohortId: "c1", members: 4, lecturesShared: 0, lecturesInCourse: 10, startsOn: null, clinic: null };
  it("shows what is done and what is left, marks the next step, and each line opens its screen", () => {
    render(<SetupChecklist lines={cohortSetup(input)} />);
    expect(screen.getByRole("heading", { name: /Set up/ }).textContent).toContain("1 of 3 done");
    const next = screen.getByRole("link", { name: /To do:\s*Share lectures/ });
    expect(next.getAttribute("href")).toBe("/admin/cohorts/c1?tab=lectures");
    expect(next.getAttribute("aria-current")).toBe("step");
    expect(next.textContent).toContain("Do this next");
    expect(screen.getByRole("link", { name: /Done:\s*Add students/ }).textContent).toContain("4 added");
  });
  it("folds to one line once everything is done", () => {
    render(<SetupChecklist lines={cohortSetup({ ...input, lecturesShared: 10, startsOn: "4 Jan 2027" })} />);
    expect(screen.getByText("Set up: all 3 steps done")).toBeTruthy();
    expect(screen.queryByText("Do this next")).toBeNull();
  });
});
