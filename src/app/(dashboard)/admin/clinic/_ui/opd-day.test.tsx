// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }), usePathname: () => "/x", useSearchParams: () => new URLSearchParams() }));

import type { ClinicPlaceBoard, ClinicPlaceBody, ClinicPlacePerson } from "@/lib/app-api/contract";
import { OpdDay } from "./opd-day";
import { OpdWeek } from "./opd-week";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const person = (userId: string, name: string, over: Partial<ClinicPlacePerson> = {}): ClinicPlacePerson => ({ userId, name, roll: null, timePref: "morning", joinedOn: null, onList: true, days: [], movable: [], away: [], partners: [], behind: false, ...over });
const board = (): ClinicPlaceBoard => ({
  v: 1,
  roundId: "r1",
  from: "2026-12-24",
  sessions: [
    { date: "2026-12-24", batch: "evening", seats: 7, people: [{ userId: "e", name: "Esha Jain" }] },
    { date: "2026-12-28", batch: "morning", seats: 7, people: [] },
    { date: "2026-12-28", batch: "evening", seats: 7, people: [{ userId: "x", name: "Extra Student", off: true }] },
    { date: "2027-02-20", batch: "morning", seats: 7, people: [{ userId: "e", name: "Esha Jain" }, { userId: "x", name: "Extra Student" }, { userId: "y", name: "Yash" }] },
  ],
  people: [
    person("a", "Asha Rao", { days: [{ date: "2026-12-10", batch: "morning" }, { date: "2027-01-04", batch: "morning" }], movable: ["2027-01-04"], partners: ["b"] }),
    person("b", "Bela Shah", { days: [{ date: "2027-01-04", batch: "morning" }], movable: ["2027-01-04"], partners: ["a"] }),
    person("c", "Chirag Dave", { timePref: "evening", behind: true }),
    person("d", "Diya Patel", { away: ["2026-12-28"] }),
  ],
});
const show = (over: Partial<React.ComponentProps<typeof OpdDay>> = {}) => {
  const place = vi.fn(async (_: string, b: ClinicPlaceBody) => ({ ok: true as const, data: { board: board(), told: "Saved line.", undo: b.action === "add" ? [{ action: "off" as const, userIds: b.userIds, date: b.date }] : [] } }));
  const reload = vi.fn(async () => ({ ok: true as const, data: board() }));
  render(<OpdDay initial={board()} actions={{ place, reload }} canWrite {...over} />);
  return { place, reload };
};
const click = (el: HTMLElement) => act(async () => void fireEvent.click(el));

describe("put a student on an OPD day", () => {
  it("empty day: tap it, Add student, pick, done; Undo sends the server's own undo", async () => {
    const { place } = show();
    await click(screen.getByTestId("opd-cal-2026-12-28"));
    expect(screen.getByText("Nobody comes yet.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Morning · 0/ }).getAttribute("aria-pressed")).toBe("true");
    await click(screen.getByRole("button", { name: "Add student" }));
    const rows = within(screen.getByRole("list", { name: "Students to pick" }));
    expect(rows.getByText(/1 visit so far · next .*4 Jan · travels with Bela Shah/)).toBeTruthy();
    expect((rows.getByRole("checkbox", { name: /Diya Patel/ }) as HTMLInputElement).disabled).toBe(true);
    expect(rows.getByText("Away or on leave this day")).toBeTruthy();
    await click(rows.getByRole("checkbox", { name: /^Asha Rao/ }));
    expect(screen.getByText(/Asha Rao travels with Bela Shah, who is not picked/)).toBeTruthy();
    await click(screen.getByRole("button", { name: "Add Bela too" }));
    await click(screen.getByRole("button", { name: /^Put Asha and Bela on Mon,? 28 Dec, morning$/ }));
    expect(place).toHaveBeenCalledWith("r1", { action: "add", userIds: ["a", "b"], date: "2026-12-28", batch: "morning", instead: { a: "2027-01-04", b: "2027-01-04" } });
    const [line, opts] = toast.success.mock.calls[0] as [string, { action: { onClick: () => void } }];
    expect(line).toBe("Saved line.");
    await act(async () => opts.action.onClick());
    expect(place).toHaveBeenLastCalledWith("r1", { action: "off", userIds: ["a", "b"], date: "2026-12-28" });
  });

  it("a warning is overruled with the one button", async () => {
    const { place } = show();
    await click(screen.getByTestId("opd-cal-2026-12-28"));
    await click(screen.getByRole("button", { name: "Add student" }));
    await click(screen.getByRole("checkbox", { name: /Chirag/ }));
    expect(screen.getByText("Chirag Dave asked for the evening. This is the morning.")).toBeTruthy();
    expect(screen.getByText(/an extra visit/)).toBeTruthy();
    await click(screen.getByRole("button", { name: /Put Chirag on .* anyway/ }));
    expect(place).toHaveBeenCalledWith("r1", { action: "add", userIds: ["c"], date: "2026-12-28", batch: "morning", ok: ["time"] });
  });

  it("opened from a student: already picked, and Change makes it an extra visit", async () => {
    const { place } = show({ student: "b", date: "2026-12-28" });
    expect(screen.getByText(/, instead of .*4 Jan/)).toBeTruthy();
    await click(screen.getByRole("button", { name: "Change the visit of Bela Shah" }));
    await act(async () => void fireEvent.change(screen.getByLabelText("Visit of Bela Shah"), { target: { value: "extra" } }));
    await click(screen.getByRole("button", { name: /Put Bela on .* anyway/ }));
    expect(place).toHaveBeenCalledWith("r1", { action: "add", userIds: ["b"], date: "2026-12-28", batch: "morning", ok: ["partner"] });
  });

  it("filter: Apply, then one line with Clear", async () => {
    show({ date: "2026-12-28" });
    await click(screen.getByRole("button", { name: "Add student" }));
    await click(screen.getByRole("button", { name: "Filter" }));
    await click(screen.getByRole("radio", { name: "Cases behind" }));
    await click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    await click(screen.getByRole("button", { name: "Clear the filter" }));
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
  });

  it("the 4th student is asked about, and a refused save shows the reason and the day as it is now", async () => {
    const reload = vi.fn(async () => ({ ok: true as const, data: board() }));
    const place = vi.fn(async () => ({ ok: false as const, code: "conflict", error: "This session is full." }));
    show({ date: "2027-02-20", student: "c", actions: { place, reload } as never });
    expect(screen.getByText("That makes 4 students. 3 is the usual number, 4 the most.")).toBeTruthy();
    await click(screen.getByRole("button", { name: /Put Chirag/ }));
    expect(screen.getByRole("alert").textContent).toContain("This session is full.");
    expect(reload).toHaveBeenCalled();
  });

  it("an extra visit can be taken off; a day of the schedule cannot; a View Admin only looks", async () => {
    const { place } = show({ date: "2026-12-28" });
    await click(screen.getByRole("button", { name: /Evening · 1/ }));
    await click(screen.getByRole("button", { name: "Take Extra Student off this day" }));
    expect(place).toHaveBeenCalledWith("r1", { action: "off", userIds: ["x"], date: "2026-12-28" });
    cleanup();
    show({ canWrite: false, date: "2026-12-28" });
    expect(screen.queryByRole("button", { name: /Add student|Take/ })).toBeNull();
  });

  it("a past day shows who was on it and opens its own page; nobody is added", async () => {
    show({ date: "2026-12-23", batch: "morning", over: [{ date: "2026-12-23", batch: "morning", people: [{ userId: "a", name: "Asha Rao" }], href: "/admin/clinic/session/s1" }] });
    expect(within(screen.getByRole("list", { name: "Who comes" })).getByText("Asha Rao")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open this session" }).getAttribute("href")).toBe("/admin/clinic/session/s1");
    expect(screen.queryByRole("button", { name: "Add student" })).toBeNull();
    await click(screen.getByTestId("opd-cal-2026-12-28"));
    expect(screen.getByRole("button", { name: "Add student" })).toBeTruthy();
  });
});

describe("this week", () => {
  const p = (name: string) => ({ userId: name, name });
  it("an older week has its arrows and a word for each student, also when it was cancelled", () => {
    const day = (over: object) => ({ date: "2026-10-06", batch: "morning" as const, people: [{ ...p("Asha Rao"), stand: { kind: "moved" as const, word: "Moved", line: null } }, { ...p("Bela Shah"), stand: { kind: "came" as const, word: "Came", line: null } }], ...over });
    render(<OpdWeek today="2026-12-23" start="2026-10-07" canWrite days={[day({}), day({ date: "2026-10-07", cancelled: true, people: [{ ...p("Esha Jain"), stand: { kind: "cancelled" as const, word: "Cancelled", line: null } }] })]} weekHref={(m) => `/w/${m}`} sessionHref={(d) => `/s/${d}`} dayHref={(d) => `/d/${d}`} />);
    expect(screen.getByRole("heading", { name: "Week of Mon 5 Oct" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Week before" }).getAttribute("href")).toBe("/w/2026-09-28");
    expect(screen.getByRole("link", { name: "Week after" }).getAttribute("href")).toBe("/w/2026-10-12");
    expect(screen.getByRole("link", { name: /Asha Rao Moved.*Bela Shah Came/ }).getAttribute("href")).toBe("/s/2026-10-06");
    expect(screen.getByRole("link", { name: /Esha Jain Cancelled/ }).getAttribute("href")).toBe("/s/2026-10-07");
  });
  it("names on each day; empty coming places say so and open the add page; past ones open the session", () => {
    render(
      <OpdWeek
        today="2026-12-23"
        canWrite
        days={[
          { date: "2026-12-22", batch: "morning", people: [p("Asha Rao"), p("Bela Shah")] },
          { date: "2026-12-22", batch: "evening", people: [] },
          { date: "2026-12-23", batch: "evening", people: [] },
          { date: "2026-12-24", batch: "morning", people: [p("Esha Jain")] },
        ]}
        sessionHref={(d, b) => `/s/${d}/${b}`}
        dayHref={(d, b) => `/d/${d}/${b}`}
        weekHref={(m) => `/w/${m}`}
      />,
    );
    expect(screen.getByRole("heading", { name: "This week" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Asha Rao, Bela Shah/ }).getAttribute("href")).toBe("/s/2026-12-22/morning");
    expect(screen.getByRole("link", { name: /Nobody yet, add someone/ }).getAttribute("href")).toBe("/d/2026-12-23/evening");
    expect(screen.getByRole("link", { name: /Esha Jain/ }).getAttribute("href")).toBe("/d/2026-12-24/morning");
    expect(screen.getAllByRole("link")).toHaveLength(5);
    expect(screen.getAllByText("No OPD")).toHaveLength(3);
  });
});
