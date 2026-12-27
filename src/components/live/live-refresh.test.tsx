// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ path: "/dashboard", refresh: vi.fn() }));
const router = { refresh: h.refresh };
vi.mock("next/navigation", () => ({ useRouter: () => router, usePathname: () => h.path }));

import { fireEvent, screen } from "@testing-library/react";
import { clearKept, readKept } from "@/lib/drafts/kept-words";
import { ClearKept, KeptWordsCard } from "./kept-words";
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

it("a student in a lecture sees the closed page within a minute, also with a panel open or a line half written", async () => {
  h.path = "/courses/c1/lessons/l1";
  render(<LiveRefresh owner="u1" />);
  await wait(1);
  answer = { ...answer, n: "9" };
  await wait(31);
  expect(h.refresh).not.toHaveBeenCalled();
  document.body.insertAdjacentHTML("beforeend", '<div role="dialog"></div><textarea>half a line</textarea>');
  document.querySelector("textarea")!.focus();
  answer = { ...answer, closed: true };
  await wait(59);
  expect(h.refresh).toHaveBeenCalled();
});

it("an admin's quiet page asks nothing, and a student's own settings are left alone while it is closed", async () => {
  h.path = "/admin/courses";
  const { unmount } = render(<LiveRefresh />);
  await wait(60);
  expect(fetch).not.toHaveBeenCalled();
  unmount();
  h.path = "/settings";
  answer = { ...answer, closed: true };
  render(<LiveRefresh owner="u1" />);
  await wait(60);
  expect(h.refresh).not.toHaveBeenCalled();
});

it("what somebody was writing is kept for them alone, offered with Copy, and gone after a log out", async () => {
  h.path = "/doubts";
  document.body.insertAdjacentHTML("beforeend", '<label>Tell the admin<textarea id="a"></textarea></label><input id="p" type="password"><textarea id="untouched">not mine</textarea>');
  render(<LiveRefresh owner="u1" />);
  await wait(1);
  fireEvent.input(document.getElementById("a")!, { target: { value: "I cannot come on Tuesday" } });
  fireEvent.input(document.getElementById("p")!, { target: { value: "secret" } });
  answer = { ...answer, closed: true };
  await wait(75);
  expect(h.refresh).toHaveBeenCalled();
  expect(readKept("u1").map((x) => [x.label, x.text])).toEqual([["Tell the admin", "I cannot come on Tuesday"]]);
  expect(readKept("u2")).toEqual([]);
  cleanup();
  const copy = vi.fn(async () => undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText: copy }, configurable: true });
  render(<KeptWordsCard owner="u1" />);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copy" })));
  expect(copy).toHaveBeenCalledWith("I cannot come on Tuesday");
  render(<KeptWordsCard owner="u2" />);
  expect(screen.getAllByTestId("kept-words")).toHaveLength(1);
  document.cookie = "vibha_bye=1; path=/";
  await act(async () => void render(<ClearKept />));
  expect(readKept("u1")).toEqual([]);
  expect(screen.queryByTestId("kept-words")).toBeNull();
  expect(document.cookie).not.toContain("vibha_bye=1");
});

it("one refusal or fault does not end the asking, and a quiet page asks only what it needs", async () => {
  clearKept();
  h.path = "/study";
  let status = 401;
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: answer }), { status })));
  render(<LiveRefresh owner="u1" />);
  await wait(1);
  expect(fetch).toHaveBeenCalledWith("/api/live?quiet=1", expect.anything());
  status = 503;
  await wait(61);
  status = 200;
  answer = { ...answer, closed: true };
  await wait(61);
  expect(h.refresh).toHaveBeenCalled();
});

it("going from one quiet page to the next does not ask each time", async () => {
  h.path = "/study";
  const { rerender } = render(<LiveRefresh owner="u1" />);
  await wait(1);
  for (const p of ["/study/m1", "/study/m2", "/games/quiz"]) {
    h.path = p;
    rerender(<LiveRefresh owner="u1" />);
    await wait(1);
  }
  expect(fetch).toHaveBeenCalledTimes(1);
});
