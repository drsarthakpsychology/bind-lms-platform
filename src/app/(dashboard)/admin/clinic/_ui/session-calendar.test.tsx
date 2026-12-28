// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ClinicSession } from "@/lib/clinic/types";
import { SessionCalendar, SessionEditor, SessionQuickEdit, UndoProvider, seriesLine } from "./session-calendar";

const push = vi.fn();
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));

const session = (o: Partial<ClinicSession> = {}): ClinicSession => ({ id: "s1", cohortIds: ["c1"], date: "2026-12-22", start: "10:00", end: "12:00", kind: "class", title: "DAY 3", place: "Room 1", onlineLink: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, movedFrom: null, batch: null, slotId: null, ...o });
const ok = <T,>(data: T) => ({ ok: true as const, data });
const cohorts = [
  { id: "c1", name: "Cohort 2" },
  { id: "c2", name: "Cohort 1" },
];

afterEach(() => {
  push.mockReset();
  refresh.mockReset();
});

describe("session calendar (website)", () => {
  const list = [session(), session({ id: "s2", start: "14:00", end: "15:00", kind: "online_class", place: null, onlineLink: "https://meet.example/x" }), session({ id: "s3", date: "2026-12-24", status: "cancelled" })];
  it("the month: today said, the open day marked, each day's sessions in its name", () => {
    render(<SessionCalendar month="2026-12" date="2026-12-22" today="2026-12-20" sessions={list} days={[]} base="/admin/clinic?cohort=c1&" view="month" />);
    expect(screen.getByRole("table", { name: "December 2026" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sunday 20 December, today, no sessions" })).toBeTruthy();
    const open = screen.getByRole("link", { name: "Tuesday 22 December, 2 sessions, 1 online" });
    expect(open.getAttribute("aria-current")).toBe("date");
    expect(open.getAttribute("href")).toBe("/admin/clinic?cohort=c1&date=2026-12-22");
    expect(open.getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("link", { name: "Thursday 24 December, 1 cancelled" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Today" }).getAttribute("href")).toBe("/admin/clinic?cohort=c1&date=2026-12-20");
    expect(screen.getByRole("link", { name: "Next month, January 2027" }).getAttribute("href")).toBe("/admin/clinic?cohort=c1&month=2027-01&date=2026-12-22");
  });
  it("arrow keys move inside the month; leaving it opens the other month", () => {
    render(<SessionCalendar month="2026-12" date="2026-12-31" today="2026-12-20" sessions={list} days={[]} base="/x?" view="month" />);
    const last = screen.getByTestId("cal-2026-12-31");
    fireEvent.keyDown(last, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(screen.getByTestId("cal-2026-12-30"));
    fireEvent.keyDown(last, { key: "ArrowRight" });
    expect(push).toHaveBeenCalledWith("/x?date=2027-01-01");
  });
  it("the dots come from the overview when the month could not be read", () => {
    render(<SessionCalendar month="2026-12" date="2026-12-20" today="2026-12-20" sessions={null} days={["2026-12-27"]} base="/x?" view="month" />);
    expect(screen.getByRole("link", { name: "Sunday 27 December, 1 session" })).toBeTruthy();
  });
  it("the week: each day with its sessions, where and whether cancelled", () => {
    render(<SessionCalendar month="2026-12" date="2026-12-22" today="2026-12-20" sessions={list} days={[]} base="/x?" view="week" cohorts={cohorts} />);
    expect(screen.getByRole("heading", { name: "Week of Mon 21 Dec" })).toBeTruthy();
    expect(screen.getByText(/, Online/)).toBeTruthy();
    expect(screen.getByText(/Room 1, cancelled/)).toBeTruthy();
    expect(screen.getAllByText("No sessions").length).toBe(5);
  });
});

describe("edit a session (website)", () => {
  it("saves only what changed, tells students, and Undo sends it back", async () => {
    const patch = vi.fn(async (_id: string, p: Record<string, unknown>) => ok({ ...session(p as Partial<ClinicSession>), told: 2 }));
    const done = vi.fn();
    render(
      <UndoProvider>
        <SessionEditor s={session()} cohorts={cohorts} patch={patch as never} dayBase="/x?date=" onDone={done} />
      </UndoProvider>,
    );
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-12-23" } });
    fireEvent.change(screen.getByLabelText("Starts (India time)"), { target: { value: "11:00" } });
    fireEvent.click(screen.getByLabelText("Cohort 1"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    });
    expect(patch).toHaveBeenCalledWith("s1", { date: "2026-12-23", start: "11:00", cohortIds: ["c1", "c2"], notify: true });
    expect(done).toHaveBeenCalled();
    expect(screen.getByText("Moved to Wednesday 23 December, 11 am to 12 pm. 2 students got a notice.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Wed 23 Dec" }).getAttribute("href")).toBe("/x?date=2026-12-23");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    });
    expect(patch).toHaveBeenLastCalledWith("s1", { date: "2026-12-22", start: "10:00", cohortIds: ["c1"], notify: true });
    expect(screen.getByText("Undone. It is back as it was.")).toBeTruthy();
  });

  it("a mistake says what to do and sends nothing; no notice when unticked", async () => {
    const patch = vi.fn(async () => ok(session({ place: "Room 2" })));
    render(<SessionEditor s={session()} cohorts={cohorts} patch={patch as never} dayBase="/x?date=" onDone={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Ends (India time)"), { target: { value: "09:00" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    });
    expect(screen.getByRole("alert").textContent).toBe("Make the end time later than the start time.");
    expect(patch).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Ends (India time)"), { target: { value: "12:00" } });
    fireEvent.change(screen.getByLabelText("Place (optional)"), { target: { value: "Room 2" } });
    fireEvent.click(screen.getByLabelText("Tell students about this change"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    });
    expect(patch).toHaveBeenCalledWith("s1", { place: "Room 2", notify: false });
  });

  it("a weekly session can be changed for this and all coming ones", async () => {
    const patch = vi.fn();
    const series = vi.fn(async () => ok({ session: session({ place: "Room 2" }), from: session().date, changed: 3, told: 0 }));
    render(<SessionEditor s={session({ slotId: "w1" })} cohorts={cohorts} patch={patch as never} series={series as never} dayBase="/x?date=" onDone={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Place (optional)"), { target: { value: "Room 2" } });
    fireEvent.click(screen.getByLabelText("This and all coming ones"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    });
    expect(series).toHaveBeenCalledWith("s1", { place: "Room 2", notify: true });
    expect(patch).not.toHaveBeenCalled();
  });

  it("says what really happened: who was told, and that one which is over stayed", () => {
    const r = { session: session({ date: "2026-12-27" }), from: "2026-12-27", changed: 2 };
    expect(seriesLine({ ...r, told: 0 }, "2026-12-27", true)).toBe("Changed from Sun 27 Dec on, 2 sessions. No notice went out: nothing new for students.");
    expect(seriesLine({ ...r, told: 40 }, "2020-12-20", true)).toMatch(/is over and stays as it was\. 40 students got one notice\.$/);
  });

  it("a server refusal shows its words and keeps the form", async () => {
    const patch = vi.fn(async () => ({ ok: false as const, error: "This session repeats every week, so moving it to another day would make the old day again." }));
    render(<SessionEditor s={session()} cohorts={cohorts} patch={patch as never} dayBase="/x?date=" onDone={() => undefined} />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "DAY 4" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    });
    expect(screen.getByRole("alert").textContent).toMatch(/repeats every week/);
    expect(screen.getByRole("button", { name: "Save changes" })).toBeTruthy();
  });

  it("Cancel session needs no confirm and has Undo; Put back on likewise", async () => {
    const patch = vi.fn(async (_id: string, p: { status?: "scheduled" | "cancelled" }) => ok(session({ status: p.status })));
    render(
      <UndoProvider>
        <SessionQuickEdit s={session()} cohorts={cohorts} patch={patch as never} dayBase="/x?date=" />
      </UndoProvider>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Cancel session" }));
    });
    expect(patch).toHaveBeenCalledWith("s1", { status: "cancelled", notify: true });
    expect(screen.getByText("DAY 3 is cancelled. No notice went out.")).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    });
    expect(patch).toHaveBeenLastCalledWith("s1", { status: "scheduled", notify: true });
  });
});
