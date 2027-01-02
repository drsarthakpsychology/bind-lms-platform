// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const at = vi.hoisted(() => ({ path: "/admin/infra" }));
vi.mock("next/navigation", () => ({ usePathname: () => at.path }));

import { AdminSectionTabs } from "./admin-section-tabs";

describe("AdminSectionTabs", () => {
  it("shows the Admins tab to a Super Admin", () => {
    render(<AdminSectionTabs />);
    expect(screen.getByRole("link", { name: "Admins" })).toHaveAttribute("href", "/admin/management");
  });
  it("leaves the Admins tab out for a View Admin (that page sends them back)", () => {
    render(<AdminSectionTabs viewOnly />);
    expect(screen.queryByRole("link", { name: "Admins" })).toBeNull();
    expect(screen.getByRole("link", { name: /Usage/ })).toBeInTheDocument();
  });
  it("practice sessions have their place: Teaching, Work to check, second row", () => {
    at.path = "/admin/sim-review";
    render(<AdminSectionTabs />);
    expect(within(screen.getByRole("navigation", { name: "Teaching pages" })).getByRole("link", { name: "Work to check" })).toHaveAttribute("aria-current", "page");
    expect(within(screen.getByRole("navigation", { name: "Work to check pages" })).getByRole("link", { name: "Practice sessions" })).toHaveAttribute("aria-current", "page");
  });
});
