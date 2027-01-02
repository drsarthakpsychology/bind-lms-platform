// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { FitTabs, noRoom } from "./fit-tabs";

/** Every tab is 50 wide; the row has room for so many. */
const wraps = (fit: number) => vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
  return { width: this.dataset.key ? 50 : fit * 50 } as DOMRect;
});
/** The tabs on screen, from left to right. */
const onScreen = () => [...document.querySelectorAll("[data-key]")].filter((e) => !e.classList.contains("invisible")).map((e) => e.textContent);
afterEach(() => void vi.restoreAllMocks());
const tabs = (open: string) => ["Inbox", "Sent", "Failed", "Waiting"].map((x) => ({ key: x, href: `/m?f=${x}`, label: x, current: x === open }));
const at = (open: string) => <FitTabs label="Folders" tabs={tabs(open)} rowClassName="" tabClassName="" openClassName="" />;

it("what does not fit whole is under the dots, not cut", async () => {
  wraps(2);
  render(at("Inbox"));
  expect(screen.getByText("Failed").closest("span[data-key]")).toHaveClass("invisible");
  expect(screen.getByText("Sent").closest("span[data-key]")).not.toHaveClass("invisible");
  await act(async () => void fireEvent.keyDown(screen.getByRole("button", { name: "More Folders" }), { key: "Enter" }));
  expect(screen.getAllByRole("menuitem").map((m) => m.textContent)).toEqual(["Failed", "Waiting"]);
});

it("the open tab always has its place, and the tabs never change their order", () => {
  for (const fit of [1, 2, 3, 4])
    for (const open of ["Inbox", "Sent", "Failed", "Waiting"]) {
      wraps(fit);
      const { unmount } = render(at(open));
      const seen = onScreen();
      expect(seen).toContain(open);
      expect(seen).toHaveLength(fit);
      expect(seen).toEqual(["Inbox", "Sent", "Failed", "Waiting"].filter((x) => seen.includes(x)));
      unmount();
      vi.restoreAllMocks();
    }
});

it("a tab that is wider than what is left takes the ones after it along", () => {
  expect(noRoom([50, 200, 50, 50], 3, 160, 0)).toEqual([1, 2]);
  expect(noRoom([50, 50], 0, 110, 10)).toEqual([]);
  // Half a pixel too much is too much: the browser would put the open tab on the next line, out of sight.
  expect(noRoom([93.9, 98.3, 102.3], 2, 306, 6)).toEqual([1]);
});

it("with room for all there are no dots", () => {
  wraps(4);
  render(at("Inbox"));
  expect(screen.queryByRole("button")).toBeNull();
});

it("a row that gets narrower while the window stays, or a tab that grows, is read again", async () => {
  let told = () => undefined as void;
  const seen: Element[] = [];
  vi.stubGlobal("ResizeObserver", class { constructor(cb: () => void) { told = cb; } observe(e: Element) { seen.push(e); } disconnect() {} });
  try {
    wraps(9);
    render(at("Inbox"));
    expect(screen.queryByRole("button")).toBeNull();
    expect(seen).toContain(screen.getByText("Sent").closest("[data-row]"));
    expect(seen).toContain(screen.getByText("Sent").closest("span[data-key]"));
    vi.restoreAllMocks();
    wraps(2);
    await act(async () => told());
    expect(screen.getByRole("button", { name: "More Folders" })).toBeTruthy();
    expect(screen.getByText("Failed").closest("span[data-key]")).toHaveClass("invisible");
  } finally {
    vi.unstubAllGlobals();
  }
});
