// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import type { ClinicDay } from "@/lib/app-api/contract";
import { TwoWeeks } from "./two-weeks";

const s = (kind: string, over = {}) => ({ id: kind, kind, title: "Class 9", start: "10:00", end: "13:00", status: "scheduled", assigned: true, ...over });
const days = [
  { date: "2026-12-28", note: null, sessions: [s("opd_morning")] },
  { date: "2026-12-29", note: null, sessions: [s("opd_morning", { assigned: false })] },
  { date: "2026-12-30", note: null, sessions: [s("class", { status: "cancelled" })] },
  { date: "2027-01-03", note: null, sessions: [s("class")] },
] as unknown as ClinicDay[];

it("my OPD days and classes open their week; someone else's OPD and a cancelled class are plain days", () => {
  render(<TwoWeeks days={days} today="2026-12-28" />);
  expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/schedule?start=2026-12-28", "/schedule?start=2027-01-03"]);
  expect(screen.getByRole("link", { name: /28 Dec.*OPD/ })).toHaveAttribute("aria-current", "date");
});
