// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { QuickButtons, quickButtons } from "./quick";
import { crumbsFromBack } from "./kit";

describe("admin Home buttons", () => {
  it("offers the daily jobs, like the phone app", () => {
    expect(quickButtons({}).map((q) => q.label)).toEqual(["Clinic today", "OPD", "Students", "Courses", "Leave requests", "Review submissions", "Certificates", "Messages", "Doubts"]);
  });

  it("shows what waits, and says it to screen readers", () => {
    render(<QuickButtons counts={{ leave: 3, papers: 2, submissions: 0 }} />);
    expect(screen.getByRole("link", { name: "Leave requests, 3 waiting" }).getAttribute("href")).toBe("/admin/clinic/leave");
    expect(screen.getByRole("link", { name: "OPD, 2 papers to review" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Review submissions" })).toBeTruthy();
  });
});

describe("breadcrumbs from a way back", () => {
  it("names the place, the way back and this page", () => {
    expect(crumbsFromBack({ href: "/admin/clinic/opd-board", label: "OPD" }, "OPD case papers")).toEqual([
      { label: "Home", href: "/admin" },
      { label: "Clinic", href: "/admin/clinic" },
      { label: "OPD", href: "/admin/clinic/opd-board" },
      { label: "OPD case papers" },
    ]);
  });

  it("does not repeat the place when the way back is the place", () => {
    expect(crumbsFromBack({ href: "/admin/students", label: "Students" }, "Asha")).toEqual([
      { label: "Home", href: "/admin" },
      { label: "Students", href: "/admin/students" },
      { label: "Asha" },
    ]);
  });
});
