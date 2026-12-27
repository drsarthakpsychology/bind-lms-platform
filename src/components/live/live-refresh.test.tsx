// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ path: "/dashboard", refresh: vi.fn() }));
const router = { refresh: h.refresh };
vi.mock("next/navigation", () => ({ useRouter: () => router, usePathname: () => h.path }));

import { LiveRefresh } from "./live-refresh";

let answer = { v: 1, ready: true, n: "1", every: 10, closed: false };
beforeEach(() => {
  vi.useFakeTimers();
  h.refresh.mockClear();
  h.path = "/dashboard";
  answer = { ...answer, n: "1", closed: false };
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: answer }), { status: 200 })));
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const wait = (s: number) => act(async () => void (await vi.advanceTimersByTimeAsync(s * 1000)));

it("loads afresh when the number moved, and never while someone types", async () => {
  render(<LiveRefresh />);
  await wait(1);
  expect(h.refresh).not.toHaveBeenCalled();
  const box = document.body.appendChild(document.createElement("textarea"));
  box.focus();
  answer = { ...answer, n: "2" };
  await wait(20);
  expect(h.refresh).not.toHaveBeenCalled();
  box.blur();
  await wait(11);
  expect(h.refresh).toHaveBeenCalledTimes(1);
});

it("a student who walks into a closed app sees it, and the closed page opens again by itself on any page", async () => {
  answer = { ...answer, closed: true };
  const { rerender } = render(<LiveRefresh />);
  await wait(1);
  expect(h.refresh).toHaveBeenCalledTimes(1);
  h.path = "/courses";
  rerender(<LiveRefresh closed />);
  h.refresh.mockClear();
  await wait(1);
  expect(h.refresh).not.toHaveBeenCalled();
  h.path = "/settings";
  rerender(<LiveRefresh closed />);
  expect(h.refresh).toHaveBeenCalledTimes(1);
  answer = { ...answer, closed: false };
  await wait(1);
  expect(h.refresh).toHaveBeenCalledTimes(2);
});
