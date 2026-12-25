// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ path: "/dashboard", router: { refresh: vi.fn() } }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path, useRouter: () => nav.router }));

import { FreshDay } from "./fresh-day";

const NOW = Date.parse("2026-12-24T12:00:00Z");
const back = () => act(() => void document.dispatchEvent(new Event("visibilitychange")));
beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  nav.router.refresh.mockClear();
  nav.path = "/dashboard";
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("a page left open overnight loads afresh once when the student comes back; a quick look away does nothing", () => {
  render(<FreshDay at={NOW} />);
  vi.setSystemTime(NOW + 60_000);
  back();
  expect(nav.router.refresh).not.toHaveBeenCalled();
  vi.setSystemTime(NOW + 20 * 3_600_000);
  back();
  back();
  expect(nav.router.refresh).toHaveBeenCalledTimes(1);
});

it("an old copy the phone brings back is caught at once, and a wrong phone clock never loops", () => {
  const { rerender } = render(<FreshDay at={NOW - 20 * 3_600_000} />);
  expect(nav.router.refresh).toHaveBeenCalledTimes(1);
  rerender(<FreshDay at={NOW - 19 * 3_600_000} />);
  expect(nav.router.refresh).toHaveBeenCalledTimes(1);
});

it("other pages, such as a test being written, are left alone", () => {
  nav.path = "/assignments/1";
  render(<FreshDay at={NOW - 20 * 3_600_000} />);
  back();
  expect(nav.router.refresh).not.toHaveBeenCalled();
});
