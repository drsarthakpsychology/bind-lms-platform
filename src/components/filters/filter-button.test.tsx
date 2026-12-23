// @vitest-environment jsdom
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/admin/list",
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

import { filterLine, type FilterGroup, type FilterValues } from "@/lib/filters/filters";
import { useKeptFilter } from "@/lib/filters/kept";
import { FilterButton, filterQuery, Filters, UrlFilters } from "./filter-button";
import { filterButton, openFilter, pickFilter } from "./testing";

const groups: FilterGroup[] = [
  { id: "time", label: "Time of day", options: [{ value: "", label: "Any time" }, { value: "am", label: "Morning" }, { value: "pm", label: "Evening", count: 4 }] },
  { id: "batch", label: "Batch", options: [{ value: "", label: "All batches" }, { value: "b2", label: "Batch 2" }] },
];

function Page({ onSubmit }: { onSubmit?: () => void }) {
  const [v, setV] = React.useState<FilterValues>({});
  return (
    <form onSubmit={onSubmit}>
      <Filters groups={groups} values={v} onApply={setV} />
      <output>{JSON.stringify(v)}</output>
    </form>
  );
}
const state = () => document.querySelector("output")!.textContent;

beforeEach(() => {
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/admin/list");
});
afterEach(() => {
  replace.mockClear();
  vi.unstubAllGlobals();
});

describe("Filter button", () => {
  it("changes nothing until Apply, then says what is on with one tap to clear", () => {
    const outer = vi.fn();
    render(<Page onSubmit={outer} />);
    const panel = openFilter();
    fireEvent.click(panel.getByRole("radio", { name: "Evening 4" }));
    fireEvent.click(panel.getByRole("radio", { name: "Batch 2" }));
    expect(state()).toBe("{}");
    fireEvent.click(panel.getByRole("button", { name: "Apply" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Evening, Batch 2")).toBeTruthy();
    expect(filterButton().getAttribute("aria-label")).toBe("Filter, 2 on: Evening, Batch 2");
    expect(filterButton().textContent).toBe("Filter2");
    expect(outer).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Clear the filter" }));
    expect(screen.queryByText("Evening, Batch 2")).toBeNull();
    expect(filterButton().getAttribute("aria-label")).toBe("Filter");
  });

  it("forgets choices that were not applied, and Clear in the panel clears at once", () => {
    render(<Page />);
    fireEvent.click(openFilter().getByRole("radio", { name: "Morning" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect((openFilter().getByRole("radio", { name: "Any time" }) as HTMLInputElement).checked).toBe(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    pickFilter("Morning");
    fireEvent.click(openFilter().getByRole("button", { name: "Clear" }));
    expect(screen.queryByText("Morning")).toBeNull();
  });

  it("opens a sheet on a phone", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener: () => {}, removeEventListener: () => {} }));
    render(<Page />);
    pickFilter("Evening 4");
    expect(state()).toContain('"time":"pm"');
  });

  it("a long group is a drop-down and a group with one choice is not shown", () => {
    const long: FilterGroup = { id: "who", label: "Teacher", options: Array.from({ length: 14 }, (_, i) => ({ value: String(i), label: `T${i}` })) };
    const { rerender } = render(<FilterButton groups={[long, { id: "one", label: "Alone", options: [{ value: "", label: "All" }] }]} values={{}} onApply={() => {}} />);
    const panel = openFilter();
    expect(panel.getByRole("combobox", { name: "Teacher" })).toHaveValue("0");
    expect(panel.queryByText("Alone")).toBeNull();
    rerender(<FilterButton groups={[]} values={{}} onApply={() => {}} />);
    expect(document.querySelector("[data-filter-button]")).toBeNull();
  });
});

describe("Filters in the address", () => {
  it("keeps other parameters, drops the opened row, and leaves no trace when cleared", () => {
    window.history.replaceState(null, "", "/admin/list?tab=a&id=9&time=am");
    render(<UrlFilters groups={groups} />);
    expect(screen.getByText("Morning")).toBeTruthy();
    pickFilter("Evening 4", "Batch 2");
    expect(replace).toHaveBeenLastCalledWith("/admin/list?tab=a&time=pm&batch=b2", { scroll: false });
    fireEvent.click(screen.getByRole("button", { name: "Clear the filter" }));
    expect(replace).toHaveBeenLastCalledWith("/admin/list?tab=a", { scroll: false });
  });
  it("a default that is not the first choice leaves no trace either", () => {
    const g: FilterGroup[] = [{ id: "show", label: "Show", none: "waiting", options: [{ value: "all", label: "All" }, { value: "waiting", label: "Waiting" }] }];
    expect(filterQuery("show=all", g, { show: "waiting" })).toBe("");
    expect(filterQuery("", g, { show: "all" })).toBe("show=all");
    expect(filterLine(g, { show: "gone" })).toBe("");
  });
});

describe("useKeptFilter", () => {
  function Kept({ allowed }: { allowed?: string[] }) {
    const [v, set] = useKeptFilter("k", "all", allowed);
    return <button onClick={() => set("notes")}>{v}</button>;
  }
  it("comes back after leaving, unless the choice is gone", () => {
    const { unmount } = render(<Kept />);
    act(() => screen.getByRole("button").click());
    expect(screen.getByRole("button").textContent).toBe("notes");
    unmount();
    const again = render(<Kept />);
    expect(screen.getByRole("button").textContent).toBe("notes");
    again.unmount();
    render(<Kept allowed={["all"]} />);
    expect(screen.getByRole("button").textContent).toBe("all");
  });
});
