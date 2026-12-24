// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { OpdWeekWide } from "./opd-week-wide";

const p = (name: string) => ({ userId: name.toLowerCase(), name });
const show = (over = {}) =>
  render(
    <OpdWeekWide
      today="2026-12-23"
      canWrite
      days={[
        { date: "2026-12-22", batch: "morning", people: [p("Asha"), p("Bela")] },
        { date: "2026-12-24", batch: "evening", people: [p("Esha")] },
        { date: "2026-12-26", batch: "morning", people: [] },
      ]}
      sessionHref={(d, b) => `/s/${d}/${b}`}
      addHref={(d, b) => `/add/${d}/${b}`}
      weekHref={(m) => `/w/${m}`}
      freeAt={(d) => (d >= "2026-12-24" ? 2 : 0)}
      {...over}
    />,
  );
const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href");

it("six days across, Morning and Evening down; a name opens the student, a free place opens Add student", () => {
  show();
  expect(screen.getAllByRole("columnheader")).toHaveLength(7);
  expect(screen.getAllByRole("rowheader").map((h) => h.textContent)).toEqual(["Morning", "Evening"]);
  expect(href("Asha")).toBe("/admin/students/asha");
  expect(screen.getByRole("link", { name: /^Who came, Morning/ }).getAttribute("href")).toBe("/s/2026-12-22/morning");
  expect(screen.getAllByRole("link", { name: /^Add student/ }).map((a) => a.getAttribute("href"))).toEqual(["/add/2026-12-26/morning", "/add/2026-12-24/evening"]);
  expect(within(screen.getByRole("navigation", { name: "Week" })).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/w/2026-12-14", "/w/2026-12-28"]);
});
it("another week has a way back; without the right to change there is no Add student", () => {
  show({ start: "2026-12-30", canWrite: false });
  expect(href("This week")).toBe("/w/null");
  expect(screen.queryByRole("link", { name: /^Add student/ })).toBeNull();
});
