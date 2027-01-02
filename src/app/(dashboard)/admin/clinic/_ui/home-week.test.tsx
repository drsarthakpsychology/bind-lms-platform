// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { HomeWeek, HomeWeekItem } from "@/lib/clinic/home-week";
import { HomeWeekStrip } from "./home-week";

const item = (over: Partial<HomeWeekItem>): HomeWeekItem => ({ id: "s1", date: "2027-01-06", start: "09:00", end: "13:00", name: "OPD morning", opd: "morning", cancelled: false, come: 3, cohortId: "c1", cohort: null, ...over });
const week = (monday: string, items: HomeWeekItem[]): HomeWeek => ({ monday, today: "2027-01-05", items });

it("one week with the days in words, a short list for the day, and arrows to older weeks", async () => {
  const load = vi.fn(async (d: string) => ({ ok: true as const, data: week(d, [item({ id: "old", date: "2026-12-29", come: 1 })]) }));
  render(<HomeWeekStrip first={week("2027-01-04", [item({}), item({ id: "s2", name: "Mood disorders", opd: null, come: null, start: "17:00", end: "18:00" }), item({ id: "s3", date: "2027-01-07", opd: null, come: null, name: "Class" })])} load={load} />);
  expect(screen.getByRole("heading", { name: "This week" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Tuesday 5 Jan, today: nothing planned" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Thursday 7 Jan: sessions" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Wednesday 6 Jan: OPD and sessions" }));
  expect(screen.getByRole("link", { name: /OPD morning/ }).getAttribute("href")).toBe("/admin/clinic/opd-day?cohort=c1&date=2027-01-06&batch=morning#opd-day-title");
  expect(screen.getByRole("link", { name: /Mood disorders/ }).getAttribute("href")).toBe("/admin/clinic/session/s2?cohort=c1");
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Week before" })));
  expect(load).toHaveBeenCalledWith("2026-12-28");
  expect(screen.queryByRole("link")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Tuesday 29 Dec: OPD" }));
  expect(screen.getByRole("link", { name: /OPD morning/ }).getAttribute("href")).toBe("/admin/clinic/session/old?cohort=c1");
});
