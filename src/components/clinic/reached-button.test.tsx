// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ tap: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: h.refresh }) }));
vi.mock("@/app/(dashboard)/_clinic/bridge", () => ({ tapMyOpdDay: h.tap }));

import { OpdDayCard, opdDayData, withReach, type OpdDayData } from "./opd-day-card";

const DAY = "2027-01-04";
const at = (t: string) => Date.parse(`${DAY}T${t}:00+05:30`);
const visit = (over: object = {}) => ({ assignmentId: "a1", date: DAY, start: "11:00", end: "13:00", state: "today", sent: false, back: false, notMarked: false, teamMateNames: [], travelsWith: [], backNote: null, ...over }) as never;
const life = (over: object = {}) => async () => ({ ok: true as const, data: { v: 1, ready: true, today: DAY, day: { date: DAY, cancelled: false, reached: null, ...over } } as never });
const card = async (time: string, load: Parameters<typeof withReach>[1] = life(), v: object = {}) => (await withReach(opdDayData([visit(v)], at(time)), load)) as OpdDayData;
const show = (d: OpdDayData) => render(<OpdDayCard d={d} as="section" />);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("I have reached on the OPD day card", () => {
  it("is the main button from early that day until the OPD ends, then stays next to sending the cases", async () => {
    for (const t of ["06:00", "10:55", "12:30"]) {
      show(await card(t));
      expect(screen.getByRole("button", { name: "I have reached" })).toHaveClass("bg-primary");
      cleanup();
    }
    show(await card("18:00"));
    expect(screen.getByRole("button", { name: "I have reached" })).not.toHaveClass("bg-primary");
    expect(screen.getByRole("link", { name: "Send cases and ask for attendance" })).toHaveClass("bg-primary");
  });

  it("is not there on another day, for a cancelled OPD, on leave, or before the database step", async () => {
    const load = vi.fn(life());
    expect((await withReach(opdDayData([visit({ date: "2027-01-05", state: "upcoming" })], at("10:00")), load))?.reach).toBeUndefined();
    expect(load).not.toHaveBeenCalled();
    expect((await card("10:00", life({ cancelled: true }))).reach).toBeUndefined();
    expect(opdDayData([visit({ state: "on_leave" })], at("10:00"))).toBeNull();
    expect((await card("10:00", async () => ({ ok: true, data: { v: 1, ready: false, today: DAY, day: null } as never }))).reach).toBeUndefined();
    expect((await card("10:00", async () => ({ ok: false, error: "x" }))).reach).toBeUndefined();
  });

  it("a cancelled OPD is not the day to go to; the next one is, and what was sent stays", () => {
    const off = visit({ cancelled: true });
    expect(opdDayData([off], at("10:00"))).toBeNull();
    expect(opdDayData([off, visit({ assignmentId: "a2", date: "2027-01-06", state: "upcoming" })], at("10:00"))).toMatchObject({ id: "a2", isToday: false });
    expect(opdDayData([visit({ cancelled: true, date: "2027-01-06", state: "upcoming" })], at("10:00"))).toBeNull();
    expect(opdDayData([visit({ cancelled: true, sent: true })], at("18:00"))?.moment).toBe("waiting");
    expect(opdDayData([visit({ cancelled: true, back: true })], at("18:00"))?.moment).toBe("back");
    expect(opdDayData([visit({ cancelled: true, state: "done" })], at("18:00"))?.moment).toBe("present");
  });

  it("shows the time after the press, and takes it back", async () => {
    const reached = { at: new Date(at("09:10")).toISOString(), arrivedAt: "", undoUntil: new Date(Date.now() + 600_000).toISOString() };
    h.tap.mockResolvedValueOnce({ ok: true, data: { day: { reached } } }).mockResolvedValueOnce({ ok: true, data: { day: { reached: null } } });
    show(await card("09:10"));
    fireEvent.click(screen.getByRole("button", { name: "I have reached" }));
    expect(await screen.findByText(/You reached at 9:10/)).toBeTruthy();
    expect(h.tap.mock.calls[0]![0]).toMatchObject({ action: "reached", date: DAY });
    fireEvent.click(screen.getByRole("button", { name: "Take back" }));
    expect(await screen.findByRole("button", { name: "I have reached" })).toBeTruthy();
    expect(h.tap.mock.calls[1]![0]).toMatchObject({ action: "undo", what: "reached" });
  });

  it("a press that got no answer is sent again as the same press", async () => {
    h.tap.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ ok: true, data: { day: { reached: null } } });
    show(await card("09:10"));
    fireEvent.click(screen.getByRole("button", { name: "I have reached" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "I have reached" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "I have reached" }));
    await waitFor(() => expect(h.tap).toHaveBeenCalledTimes(2));
    expect(h.tap.mock.calls[1]![0].clientId).toBe(h.tap.mock.calls[0]![0].clientId);
  });

  it("who has reached is not asked about being late", async () => {
    show(await card("10:30", life({ reached: { at: new Date(at("10:20")).toISOString(), undoUntil: null } })));
    expect(screen.getByText(/You reached at 10:20/)).toBeTruthy();
    expect(screen.queryByText("Running late")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
