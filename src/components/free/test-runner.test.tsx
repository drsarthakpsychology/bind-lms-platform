// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/home/fonts", () => ({ archivo: { variable: "" }, pixel: { variable: "" }, pixelDigits: { variable: "" } }));

import { TestRunner } from "./test-runner";

const pick = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const URGENT = "Please talk to someone today.";
/** The phone's Back button. */
const back = () =>
  act(async () => {
    const done = new Promise((r) => window.addEventListener("popstate", r, { once: true }));
    window.history.back();
    await done;
  });

function start(id: string) {
  render(<TestRunner id={id} />);
  fireEvent.click(screen.getByRole("button", { name: /^Start/ }));
}

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
});

describe("PHQ-9 question 9", () => {
  it.each(["Several days", "More than half the days", "Nearly every day"])("help shows at once for %s, and the result never plays it down", (level) => {
    start("phq-9");
    for (let k = 0; k < 8; k++) pick("Not at all");
    expect(screen.queryByText(URGENT)).toBeNull();
    pick(level);
    // The extra question is next: the help box is already there, with both numbers.
    expect(screen.getByText("Last one")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain(URGENT);
    expect(screen.getByRole("link", { name: "112" }).getAttribute("href")).toBe("tel:112");
    expect(screen.getByRole("link", { name: /14416/ }).getAttribute("href")).toBe("tel:14416");

    pick("Not difficult at all");
    const page = document.body.textContent!;
    expect(page).toContain(URGENT);
    expect(page).toContain("Get help today");
    expect(page).not.toMatch(/few or no symptoms|Keep doing what works|Check in again any time|Minimal|take this again in/i);
  });

  it("stays on screen when the person goes back to question 9", async () => {
    start("phq-9");
    for (let k = 0; k < 8; k++) pick("Not at all");
    pick("Several days");
    await back();
    expect(screen.getByText("9 / 9")).toBeTruthy();
    expect(screen.getByText(URGENT)).toBeTruthy();
  });

  it("a low score without question 9 reads as before", () => {
    start("phq-9");
    for (let k = 0; k < 9; k++) pick("Not at all");
    expect(document.body.textContent).toContain("few or no symptoms");
    expect(screen.queryByText(URGENT)).toBeNull();
  });

  it("the help box prints dark on white", () => {
    for (const f of ["site", "free"]) {
      const css = readFileSync(`src/components/free/${f}.module.css`, "utf8");
      const print = css.slice(css.lastIndexOf("@media print"));
      expect(print).toMatch(/\.crisisUrgent \{\s*background: #fff;\s*border-color: #111;\s*color: #111;/);
    }
  });
});

describe("moving through a self-check", () => {
  it("number keys answer the extra question too", () => {
    start("gad-7");
    for (let k = 0; k < 7; k++) pick("Several days");
    fireEvent.keyDown(screen.getByRole("heading"), { key: "2" });
    expect(document.body.textContent).toContain("somewhat difficult");
  });

  it("Back goes back one question and keeps the answers", async () => {
    start("gad-7");
    for (let k = 0; k < 3; k++) pick("Several days");
    expect(screen.getByText("4 / 7")).toBeTruthy();
    await back();
    expect(screen.getByText("3 / 7")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Several days" }).getAttribute("aria-checked")).toBe("true");
    expect(JSON.stringify(window.history.state)).toBe('{"selfCheck":"gad-7","step":3}');
  });

  it("Back after Take it again never shows a result without answers", async () => {
    start("gad-7");
    for (let k = 0; k < 7; k++) pick("Not at all");
    fireEvent.click(screen.getByRole("button", { name: "Take it again" }));
    expect(screen.getByText("1 / 7")).toBeTruthy();
    await back();
    expect(screen.getByText("1 / 7")).toBeTruthy();
  });
});
