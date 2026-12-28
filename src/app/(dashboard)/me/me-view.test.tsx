// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: vi.fn() }));
vi.mock("../view-mode-actions", () => ({ setViewMode: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {}, replace() {}, refresh() {} }), usePathname: () => "/me", useSearchParams: () => new URLSearchParams() }));

import { ME_GROUPS, visibleGroups } from "@/components/navigation/v2-config";
import { MeView } from "./me-view";

const full = visibleGroups(ME_GROUPS, { scope: "full", showStudy: true, blocked: [], flags: { journal: "unlocked" } });
const base = { name: "Ananya Krishnamurthy", email: "ananya@example.com", roleWord: "Student", rollNumber: "VSP-0142", groups: full, whatsappHref: "https://wa.me/1", student: true, preview: false };

describe("Me (new design)", () => {
  it("shows who you are, every place you may open, help, display and account, in that order", () => {
    render(<MeView {...base} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Ananya Krishnamurthy");
    expect(screen.getByText("VSP-0142")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent?.replace(/^\d+/, ""))).toEqual(["Clinic", "Your work", "Look after yourself", "Help", "Need a hand?", "Display", "Account"]);
    for (const g of full) for (const r of g.rows) expect(screen.getByRole("link", { name: r.label })).toHaveAttribute("href", r.href);
    expect(screen.getByRole("link", { name: /Message us on WhatsApp/ })).toHaveAttribute("href", "https://wa.me/1");
    expect(screen.getByRole("switch", { name: /Dark mode/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("is two columns when the page is wide: places on the left, help, display and account on the right", () => {
    const { container } = render(<MeView {...base} />);
    const grid = container.querySelector("[data-me-columns]")!;
    // The columns follow the page column's own width (a container query), one column by default.
    expect(grid.parentElement!.className).toContain("@container");
    expect(grid.className).toContain("grid-cols-[minmax(0,1fr)]");
    expect(grid.className).toMatch(/@3xl:grid-cols-\[/);
    expect(grid.children).toHaveLength(2);
    const [left, right] = Array.from(grid.children) as HTMLElement[];
    expect(within(left).getAllByRole("heading", { level: 2 })).toHaveLength(4);
    expect(within(right).getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Need a hand?", "Display", "Account"]);
    // The side column stays in view on wide screens only.
    expect(right.className).toMatch(/@3xl:sticky/);
  });

  it("says in one calm row what a student under 18 still owes, and that it is over at 18", () => {
    const { rerender } = render(<MeView {...base} parent="ask" />);
    expect(screen.getByRole("link", { name: /We need a signed yes from your parent/ })).toHaveAttribute("href", "/me/parents-yes");
    rerender(<MeView {...base} parent="turned_18" />);
    expect(screen.getByText("You are 18 now")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /signed yes/ })).toBeNull();
    rerender(<MeView {...base} />);
    expect(screen.queryByText(/signed yes/)).toBeNull();
  });

  it("a lecture-only account with no name still gets a title and its account rows", () => {
    const lite = visibleGroups(ME_GROUPS, { scope: "lectures_only", showStudy: false, blocked: [], flags: {} });
    render(<MeView {...base} name={null} rollNumber={null} groups={lite} student />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Me");
    expect(screen.getByRole("link", { name: "My progress" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Doubts" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("an admin looking at the student side can go back to admin", () => {
    render(<MeView {...base} roleWord="Admin, seeing the student side" student={false} preview />);
    expect(screen.getByRole("button", { name: "Back to admin" })).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: /Funny reactions/ })).toBeNull();
  });
});
