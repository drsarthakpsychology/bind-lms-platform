// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ClinicSlot } from "@/lib/clinic/types";
import { conflictLine, previewText, WeeklyTimetable } from "./timetable";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

const slot = (o: Partial<ClinicSlot> = {}): ClinicSlot => ({ id: "sl1", cohortIds: ["c1"], weekday: 1, start: "09:00", end: "11:00", kind: "class", title: "DAY 3", place: "Room 1", onlineLink: null, compulsory: true, validFrom: null, validTo: null, active: true, ...o });
const ok = <T,>(data: T) => ({ ok: true as const, data });
const actions = (conflicts: { date: string; start: string; end: string; title: string; withTitle: string; withStart: string; withEnd: string }[] = []) => ({
  saveSlot: vi.fn(),
  deleteSlot: vi.fn(),
  apply: vi.fn(),
  preview: vi.fn(async () => ok({ created: 2, skipped: 1, conflicts })),
  addSession: vi.fn(),
  patchSession: vi.fn(),
  saveNote: vi.fn(),
});

describe("preview words", () => {
  it("says what will be made and what is already there", () => {
    expect(previewText({ created: 2, skipped: 1, conflicts: [] })).toBe("Will make 2 sessions. 1 is already made and stays as it is.");
    expect(previewText({ created: 1, skipped: 0, conflicts: [] })).toBe("Will make 1 session.");
    expect(previewText({ created: 0, skipped: 4, conflicts: [] })).toBe("Nothing new to make: those days already have their sessions.");
  });

  it("a clash names both sessions and the day", () => {
    expect(conflictLine({ date: "2026-12-21", start: "09:00", end: "11:00", title: "DAY 3", withTitle: "Ward round", withStart: "10:00", withEnd: "12:00" })).toBe("DAY 3, 9 to 11 am, clashes with Ward round, 10 am to 12 pm, on Mon 21 Dec.");
  });
});

describe("weekly pattern", () => {
  it("shows day, time and kind first, the rest under More details, and the preview count", async () => {
    render(<WeeklyTimetable cohortId="c1" slots={[slot()]} actions={actions() as never} canWrite today="2026-12-21" />);
    expect(screen.getByText("Monday")).toBeTruthy();
    const time = screen.getByText("9 to 11 am");
    expect(time.parentElement!.textContent).toContain("Class");
    expect(screen.getByText("More details")).toBeTruthy();
    // The optional parts are inside the closed disclosure, not the summary line.
    expect(screen.getByText("DAY 3").closest("details")).toBeTruthy();
    expect(await screen.findByText("Will make 2 sessions. 1 is already made and stays as it is.")).toBeTruthy();
  });

  it("names a clash before anything is saved", async () => {
    render(
      <WeeklyTimetable
        cohortId="c1"
        slots={[slot()]}
        actions={actions([{ date: "2026-12-21", start: "09:00", end: "11:00", title: "DAY 3", withTitle: "Ward round", withStart: "10:00", withEnd: "12:00" }]) as never}
        canWrite
        today="2026-12-21"
      />,
    );
    expect(await screen.findByText("DAY 3, 9 to 11 am, clashes with Ward round, 10 am to 12 pm, on Mon 21 Dec.")).toBeTruthy();
  });
});
