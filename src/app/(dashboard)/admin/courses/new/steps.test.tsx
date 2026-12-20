// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NEW_COURSE_STEPS, NewCourseSteps } from "./steps";

describe("New course steps", () => {
  it("marks the step you are on and ticks the ones done", () => {
    render(<NewCourseSteps at={2} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[0]!.textContent).toContain("✓");
    expect(items[2]).not.toHaveAttribute("aria-current");
  });
  it("plain words, no dashes", () => {
    for (const s of NEW_COURSE_STEPS) expect(s).not.toMatch(/[\u2013\u2014]/);
  });
});
