// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const router = { replace: vi.fn(), refresh: vi.fn(), push: vi.fn() };
let here = "/admin/clinic/session/1";
vi.mock("next/navigation", () => ({ usePathname: () => here, useRouter: () => router }));

import { CameFrom, useGoUp, WayBackLink } from "./way-back";

const O = "http://localhost:3000";
function tab(urls: string[]) {
  const entries = urls.map((u, index) => ({ url: `${window.location.origin || O}${u}`, index }));
  (window as unknown as { navigation?: unknown }).navigation = Object.assign(new EventTarget(), { entries: () => entries, currentEntry: entries.at(-1) });
}
beforeEach(() => vi.clearAllMocks());
afterEach(() => {
  cleanup();
  delete (window as unknown as { navigation?: unknown }).navigation;
  here = "/admin/clinic/session/1";
});

it("steps back to the list as it was left", () => {
  tab(["/admin/clinic?date=2026-12-20", "/admin/clinic/session/1/code", "/admin/clinic/session/1"]);
  const go = vi.spyOn(window.history, "go").mockImplementation(() => {});
  render(<WayBackLink href="/admin/clinic" label="Clinic" />);
  const a = screen.getByRole("link", { name: "Clinic" });
  expect(a.getAttribute("href")).toBe("/admin/clinic?date=2026-12-20");
  fireEvent.click(a);
  expect(go).toHaveBeenCalledWith(-2);
});

it("without the browser's list it is a plain link to the parent", () => {
  render(<WayBackLink href="/admin/clinic" label="Clinic" />);
  expect(screen.getByRole("link", { name: "Clinic" }).getAttribute("href")).toBe("/admin/clinic");
});

it("names the page he came from beside the breadcrumb, not when the breadcrumb has it", () => {
  tab(["/admin", "/admin/clinic/session/1"]);
  const { rerender } = render(<CameFrom steps={["/admin/clinic"]} />);
  expect(screen.getByRole("link").textContent).toBe("Back to Today");
  rerender(<CameFrom steps={["/admin"]} />);
  expect(screen.queryByRole("link")).toBeNull();
});

it("after the last of a queue: back to the list, or the list itself from an email", () => {
  here = "/admin/doubts/1";
  const go = vi.spyOn(window.history, "go").mockImplementation(() => {});
  const Done = () => {
    const up = useGoUp();
    return <button onClick={() => up("/admin/doubts?view=open")}>Done</button>;
  };
  tab(["/admin/doubts?view=open", "/admin/doubts/1?view=open"]);
  const { unmount } = render(<Done />);
  fireEvent.click(screen.getByText("Done"));
  expect(go).toHaveBeenCalledWith(-1);
  unmount();
  tab(["/admin/doubts/1"]);
  render(<Done />);
  fireEvent.click(screen.getByText("Done"));
  expect(router.replace).toHaveBeenCalledWith("/admin/doubts?view=open");
});
