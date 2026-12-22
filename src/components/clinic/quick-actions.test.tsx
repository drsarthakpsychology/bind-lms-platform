// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OpdQuickActions, QUICK } from "./quick-actions";

describe("OPD quick actions (student website)", () => {
  it("scan, case paper, leave and days away are one tap each", () => {
    render(<OpdQuickActions papers away scan />);
    const nav = screen.getByRole("navigation", { name: "Quick actions" });
    expect(nav.querySelectorAll("a")).toHaveLength(4);
    expect(screen.getByRole("link", { name: "Scan attendance" }).getAttribute("href")).toBe("/attendance/scan");
    expect(screen.getByRole("link", { name: "Upload case paper" }).getAttribute("href")).toBe("/opd?view=papers");
    expect(screen.getByRole("link", { name: "Days I cannot come" }).getAttribute("href")).toBe("/opd?view=availability");
  });
  it("hides what the page cannot show", () => {
    render(<OpdQuickActions papers={false} away={false} />);
    expect(screen.queryByRole("link", { name: "Upload case paper" })).toBeNull();
    expect(screen.getByRole("link", { name: "Ask for leave" })).toBeTruthy();
  });
  it("no Scan unless there is a class to scan: OPD is marked by the admin", () => {
    render(<OpdQuickActions papers away />);
    expect(screen.queryByRole("link", { name: "Scan attendance" })).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });
  it("plain words with no dashes", () => {
    for (const q of QUICK) expect(q.label).not.toMatch(/[\u2013\u2014]/);
  });
});
