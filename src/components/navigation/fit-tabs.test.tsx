// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { FitTabs } from "./fit-tabs";

/** The browser puts what does not fit on the next line: here everything from the third tab on. */
const wraps = (from: number) => vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
  return this.dataset.key && [...this.parentElement!.children].indexOf(this) >= from ? 48 : 0;
});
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

it("the open tab is moved into the row; with room for all there are no dots", () => {
  wraps(2);
  const { unmount } = render(at("Waiting"));
  expect(screen.getByText("Waiting").closest("span[data-key]")).toHaveClass("-order-1");
  unmount();
  vi.restoreAllMocks();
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
