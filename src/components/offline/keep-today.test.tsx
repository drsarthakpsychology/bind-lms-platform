// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { KeepToday, LAST_TODAY, WipeToday } from "./keep-today";

const page = readFileSync("public/offline.html", "utf8");
/** Run the offline page's own script on its own markup. */
function open() {
  document.body.innerHTML = page.slice(page.indexOf("<main>"), page.indexOf("</main>") + 7);
  new Function(page.slice(page.indexOf("<script>") + 8, page.indexOf("</script>")))();
  return document.body.textContent ?? "";
}

describe("Today without internet", () => {
  it("shows the last day kept, with its time, as plain text", () => {
    render(<KeepToday lines={[{ label: "Next OPD", text: "Tuesday, 5 Jan, 11 am to 2 pm" }, { label: "My cases", text: "<img src=x>" }]} />);
    const text = open();
    expect(text).toContain("Last updated");
    expect(text).toContain("Tuesday, 5 Jan, 11 am to 2 pm");
    expect(document.querySelector("img")).toBeNull();
  });
  it("after signing out there is nothing to show", () => {
    render(<KeepToday lines={[{ label: "Next OPD", text: "Tuesday" }]} />);
    render(<WipeToday />);
    expect(localStorage.getItem(LAST_TODAY)).toBeNull();
    expect(open()).not.toContain("Tuesday");
  });
  it("the worker answers only a page that could not be opened, and keeps nothing else", async () => {
    const on: Record<string, (e: unknown) => void> = {};
    const sw = readFileSync("public/sw.js", "utf8");
    const caches = { match: vi.fn(async () => "offline page"), open: vi.fn(), keys: vi.fn() };
    const fetch = vi.fn(async () => Promise.reject(new Error("offline")));
    new Function("self", "caches", "fetch", "Response", sw)({ addEventListener: (k: string, f: (e: unknown) => void) => (on[k] = f) }, caches, fetch, { error: () => "error" });
    const respondWith = vi.fn();
    on.fetch!({ request: { mode: "cors", method: "GET" }, respondWith });
    on.fetch!({ request: { mode: "navigate", method: "POST" }, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
    on.fetch!({ request: { mode: "navigate", method: "GET" }, preloadResponse: Promise.resolve(undefined), respondWith });
    await expect(respondWith.mock.calls[0]![0]).resolves.toBe("offline page");
    expect(sw).not.toMatch(/\.put\(/);
  });
});
