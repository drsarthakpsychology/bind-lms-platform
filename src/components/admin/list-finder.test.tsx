// @vitest-environment jsdom
import { openFilter, pickFilter } from "@/components/filters/testing";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { FindChip } from "@/lib/admin/find";
import { ListFinder, useListFind } from "./list-finder";

type P = { id: string; name: string; email?: string; phone?: string; done: boolean };
const PEOPLE: P[] = [
  { id: "1", name: "Asha Rao", email: "asha@example.com", phone: "9825012345", done: true },
  { id: "2", name: "Dev Shah", email: "dshah@example.com", done: false },
  { id: "3", name: "Meera Iyer", phone: "9000011111", done: false },
];
const CHIPS: FindChip<P>[] = [{ id: "all", label: "Everyone" }, { id: "todo", label: "Not done", test: (p) => !p.done }];
const person = (p: P) => ({ name: p.name, email: p.email, phone: p.phone });

function Harness({ onEnter, url = false, noun }: { onEnter?: (rows: P[]) => void; url?: boolean; noun?: { one: string; many: string } }) {
  const find = useListFind({ items: PEOPLE, person, chips: CHIPS, url });
  return (
    <div>
      <ListFinder {...find.bar} label="Find a student" sticky noun={noun} onEnter={() => onEnter?.(find.rows)} end={<button type="button">More</button>} />
      <ul aria-label="rows">
        {find.rows.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
      <textarea aria-label="Elsewhere" />
    </div>
  );
}
const box = () => screen.getByRole("textbox", { name: "Find a student" }) as HTMLInputElement;
const shown = () => within(screen.getByRole("list", { name: "rows" })).getAllByRole("listitem").map((li) => li.textContent);

describe("ListFinder", () => {
  it("finds by name, email or phone", () => {
    render(<Harness />);
    fireEvent.change(box(), { target: { value: "me" } });
    expect(shown()).toEqual(["Meera Iyer"]);
    fireEvent.change(box(), { target: { value: "dshah@" } });
    expect(shown()).toEqual(["Dev Shah"]);
    fireEvent.change(box(), { target: { value: "98250" } });
    expect(shown()).toEqual(["Asha Rao"]);
  });

  it("chips show counts, narrow the list, and the count line reads X of Y with Clear", () => {
    render(<Harness />);
    expect(screen.getByRole("status").textContent).toBe("3 students");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    pickFilter("Not done 2");
    expect(shown()).toEqual(["Dev Shah", "Meera Iyer"]);
    expect(screen.getByRole("status").textContent).toBe("2 of 3");
    expect(screen.getByText("Not done")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(shown()).toHaveLength(3);
    expect(openFilter().getByRole("radio", { name: "Everyone 3" })).toBeChecked();
  });

  it("/ focuses the box from the page, but not while typing in another field", () => {
    render(<Harness />);
    const other = screen.getByRole("textbox", { name: "Elsewhere" });
    other.focus();
    fireEvent.keyDown(other, { key: "/" });
    expect(document.activeElement).toBe(other);
    other.blur();
    fireEvent.keyDown(document.body, { key: "/" });
    expect(document.activeElement).toBe(box());
    fireEvent.keyDown(document.body, { key: "/", ctrlKey: true });
  });

  it("Esc clears the text first, then leaves the box; the x button clears too", () => {
    render(<Harness />);
    box().focus();
    fireEvent.change(box(), { target: { value: "dev" } });
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(box().value).toBe("");
    expect(document.activeElement).toBe(box());
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(document.activeElement).not.toBe(box());
    fireEvent.change(box(), { target: { value: "dev" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear the search" }));
    expect(box().value).toBe("");
  });

  it("Enter hands the rows left to the caller", () => {
    const onEnter = vi.fn();
    render(<Harness onEnter={onEnter} />);
    fireEvent.change(box(), { target: { value: "dev" } });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(onEnter.mock.calls[0]![0].map((p: P) => p.name)).toEqual(["Dev Shah"]);
  });

  it("mirrors its state to the address with replace, and leaves no trace when cleared", async () => {
    vi.useFakeTimers();
    try {
      window.history.replaceState(null, "", "/admin/list?tab=a");
      const push = vi.spyOn(window.history, "pushState");
      render(<Harness url />);
      fireEvent.change(box(), { target: { value: "de" } });
      pickFilter("Not done 2");
      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
      expect(window.location.search).toBe("?tab=a&q=de&show=todo");
      fireEvent.click(screen.getByRole("button", { name: "Clear" }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
      expect(window.location.search).toBe("?tab=a");
      expect(push).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("names its own things", () => {
    render(<Harness noun={{ one: "team", many: "teams" }} />);
    expect(screen.getByRole("status").textContent).toBe("3 teams");
    expect(screen.getByRole("search", { name: "Find a student" })).toBeTruthy();
  });
});
