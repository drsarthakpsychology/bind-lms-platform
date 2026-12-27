// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ClinicDay } from "@/lib/app-api/contract";
import { monthGrid, monthPlus, MonthView } from "./month-view";

afterEach(cleanup);
const s = (kind: string, over = {}) => ({ id: kind, kind, title: "Class 9", start: "10:00", end: "13:00", status: "scheduled", assigned: true, my: { status: "upcoming" }, ...over });
const day = (date: string, ...sessions: unknown[]) => ({ date, note: null, sessions }) as unknown as ClinicDay;

describe("my month", () => {
  it("weeks start on Monday and every day is there once", () => {
    expect(monthGrid("2026-12")[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(monthGrid("2027-02").flat().filter(Boolean)).toHaveLength(28);
    expect(monthPlus("2026-12", 1)).toBe("2027-01");
    expect(monthPlus("2027-01", -1)).toBe("2026-12");
  });
  it("my OPD days show before their session is made, someone else's OPD does not, and a tap opens the day", async () => {
    const load = vi.fn(async () => ({ ok: true as const, data: [day("2026-12-29", s("opd_morning", { assigned: false }))] }));
    render(<MonthView first={[day("2026-12-28")]} opd={[{ date: "2026-12-30", start: "11:00", end: "14:00" }]} today="2026-12-28" load={load} />);
    await waitFor(() => expect(load).toHaveBeenCalledWith("2026-12"));
    expect(screen.getByRole("button", { name: /28 Dec/ })).toHaveAttribute("aria-current", "date");
    expect(screen.queryByRole("button", { name: /29 Dec.*OPD/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /30 Dec.*your OPD day/ }));
    expect(screen.getByRole("link", { name: "Your OPD day" })).toHaveAttribute("href", "/opd");
    expect(screen.getByText(/11 am to 2 pm/)).toBeTruthy();
  });
  it("another month is asked for once; a failure says so and can be tried again", async () => {
    const load = vi.fn(async (m: string) => (m === "2027-01" && load.mock.calls.length < 3 ? { ok: false as const, error: "Could not reach the server." } : { ok: true as const, data: [] }));
    render(<MonthView first={[]} opd={[]} today="2026-12-28" load={load} />);
    await waitFor(() => expect(screen.getByText("Nothing on this day.")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Month after" }));
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByText("Nothing on this day.")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Month before" }));
    fireEvent.click(screen.getByRole("button", { name: "Month after" }));
    expect(load).toHaveBeenCalledTimes(3);
  });
  it("loaded afresh, a cancelled class goes from the month that was already read", async () => {
    let now = [day("2026-12-29", s("class"))];
    const load = vi.fn(async () => ({ ok: true as const, data: now }));
    const { rerender } = render(<MonthView first={now} opd={[]} today="2026-12-28" load={load} />);
    await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
    now = [day("2026-12-29", s("class", { status: "cancelled" }))];
    rerender(<MonthView first={now} opd={[]} today="2026-12-28" load={load} />);
    expect(screen.queryByRole("button", { name: /29 Dec.*1 class/ })).toBeNull();
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2));
  });
});
