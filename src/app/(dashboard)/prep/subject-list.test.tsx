// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => "/prep",
  useSearchParams: () => new URLSearchParams(),
}));

import { SubjectList, type SubjectGroup } from "./subject-list";

const groups: SubjectGroup[] = [
  {
    title: "Clinical",
    rows: [
      { subject: "psychopathology", title: "Psychopathology", meta: "600+ questions", side: "72% right" },
      { subject: "clinical-therapies", title: "Therapies" },
    ],
  },
  {
    title: "Methods and assessment",
    rows: [
      { subject: "statistics", title: "Statistics", meta: "200+ questions" },
      { subject: "research-methods", title: "Research methods" },
    ],
  },
];
const optional = [{ subject: "ugc-paper1", title: "General paper", meta: "Optional · Teaching, research and reasoning" }];

describe("SubjectList", () => {
  it("groups subjects under headers and keeps every one reachable by URL", () => {
    render(<SubjectList groups={groups} optional={optional} />);
    expect(screen.getByRole("heading", { name: "Clinical" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Methods and assessment" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Psychopathology/ })).toHaveAttribute("href", "/prep/psychopathology");
    expect(screen.getByRole("link", { name: /Statistics/ })).toHaveAttribute("href", "/prep/statistics");
    expect(screen.getByRole("link", { name: /General paper/ })).toHaveAttribute("href", "/prep/ugc-paper1");
  });

  it("filters subjects as you type and hides empty groups", () => {
    render(<SubjectList groups={groups} optional={optional} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "stat" } });
    expect(screen.getByRole("link", { name: /Statistics/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Psychopathology/ })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Clinical" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Methods and assessment" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /General paper/ })).toBeNull();
  });

  it("shows a plain empty line when nothing matches", () => {
    render(<SubjectList groups={groups} optional={optional} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzzz" } });
    expect(screen.getByText("No subjects match")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
