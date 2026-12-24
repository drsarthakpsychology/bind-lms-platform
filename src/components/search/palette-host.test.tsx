// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
// next/dynamic loads the search code later in the browser; here it is in at once.
vi.mock("next/dynamic", async () => {
  const m = await import("./palette-with-places");
  return { default: () => m.PaletteWithPlaces };
});

import { PaletteHost } from "./palette-host";

let resolveList: (v: unknown) => void = () => {};
const fetchMock = vi.fn(
  () =>
    new Promise((res) => {
      resolveList = res;
    }),
);

beforeEach(() => {
  window.localStorage.clear();
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PaletteHost", () => {
  it("fetches nothing on load", () => {
    render(<PaletteHost />);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens on the first key, before the list arrives, with the menu places ready", async () => {
    render(<PaletteHost />);
    act(() => {
      fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    });
    expect(screen.getByRole("dialog", { name: "Search" })).toBeTruthy();
    expect(screen.getAllByText("Lectures").length).toBeGreaterThan(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String((fetchMock.mock.calls[0] as unknown[])[0])).toContain("/api/search/index");

    // Typing works while the list is on its way.
    const input = screen.getByRole("combobox", { name: "Search" });
    fireEvent.change(input, { target: { value: "fluoxetine" } });
    expect(screen.getByText("Looking…")).toBeTruthy();

    await act(async () => {
      resolveList({ ok: true, json: async () => ({ entries: [{ id: "med-f", label: "Fluoxetine", hint: "Medicines · SSRI", href: "/practice/medicines/f", group: "Medicines" }] }) });
      await Promise.resolve();
    });
    expect(await screen.findByText("Fluoxetine")).toBeTruthy();
  });

  it("opens from the top bar's search box event, and fetches the list only once", async () => {
    render(<PaletteHost />);
    act(() => {
      window.dispatchEvent(new Event("plms:open-search"));
    });
    expect(screen.getByRole("dialog", { name: "Search" })).toBeTruthy();
    await act(async () => {
      resolveList({ ok: true, json: async () => ({ entries: [] }) });
      await Promise.resolve();
    });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    act(() => {
      window.dispatchEvent(new Event("plms:open-search"));
    });
    expect(screen.getByRole("dialog", { name: "Search" })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("never offers admin screens to a student", () => {
    render(<PaletteHost />);
    act(() => {
      fireEvent.keyDown(window, { key: "/" });
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Search" }), { target: { value: "students" } });
    expect([...document.querySelectorAll("a")].some((a) => a.getAttribute("href")?.startsWith("/admin"))).toBe(false);
  });
});
