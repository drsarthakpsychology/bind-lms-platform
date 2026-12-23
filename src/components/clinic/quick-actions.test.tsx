// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OpdQuickActions, QUICK } from "./quick-actions";

describe("OPD quick actions (student website)", () => {
  it("scan, my cases and I can't come are one tap each", () => {
    render(<OpdQuickActions papers scan />);
    const nav = screen.getByRole("navigation", { name: "Quick actions" });
    expect(nav.querySelectorAll("a")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Scan attendance" }).getAttribute("href")).toBe("/attendance/scan");
    expect(screen.getByRole("link", { name: "Send my cases" }).getAttribute("href")).toBe("/opd?view=papers");
    expect(screen.getByRole("link", { name: "I can't come" }).getAttribute("href")).toBe("/leave");
  });
  it("hides what the page cannot show", () => {
    render(<OpdQuickActions papers={false} />);
    expect(screen.queryByRole("link", { name: "Send my cases" })).toBeNull();
    expect(screen.getByRole("link", { name: "I can't come" })).toBeTruthy();
  });
  it("no Scan unless there is a class to scan: OPD is marked by the admin", () => {
    render(<OpdQuickActions papers />);
    expect(screen.queryByRole("link", { name: "Scan attendance" })).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
  it("plain words with no dashes", () => {
    for (const q of QUICK) expect(q.label).not.toMatch(/[\u2013\u2014]/);
  });
});
