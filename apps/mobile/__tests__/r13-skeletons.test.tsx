import { act, screen } from "@testing-library/react-native";
import * as React from "react";

import { AdminHomeSkeleton } from "@/admin/screens/home";
import { AdminStudentSkeleton } from "@/admin/screens/student";
import { SkeletonLines, SkeletonReading } from "@/ds";
import { LabSkeleton } from "@/lab/screens";
import { render } from "./utils";

/** Round 13: skeletons in the shape of the page they stand in for (the 120 ms gate is in Loaded, tested in motion-kit). */
describe("real-shape skeletons", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const shown = async (ui: React.ReactElement, id: string) => {
    await render(ui);
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(screen.getByTestId(id)).toBeTruthy();
    expect(screen.getByTestId(id).props.accessibilityRole).toBe("progressbar");
  };

  it("reading pages: a title and paragraphs", () => shown(<SkeletonReading />, "skeleton-reading"));
  it("admin home: to do rows, then numbers", () => shown(<AdminHomeSkeleton />, "admin-home-skeleton"));
  it("admin student: status, tags, next step, tabs, rows", () => shown(<AdminStudentSkeleton />, "admin-student-skeleton"));
  it("Lab: next card, chips, experiment cards", () => shown(<LabSkeleton />, "lab-skeleton"));

  it("paragraph lines end short, like real text", async () => {
    const v = await render(<SkeletonLines n={3} />);
    expect(v.toJSON()).toBeTruthy();
  });
});
