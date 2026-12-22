// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { OpdFreeSlotsResult } from "./board-logic";
import { BoardFreeSlots } from "./board-free-slots";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh, push: () => undefined, replace: () => undefined }), usePathname: () => "/admin/clinic/opd-board", useSearchParams: () => new URLSearchParams() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

afterEach(() => {
  vi.clearAllMocks();
});

const data = (): OpdFreeSlotsResult => ({
  today: "2026-12-22",
  slots: [
    {
      date: "2026-12-23",
      batch: "morning",
      seats: 2,
      used: 1,
      free: 1,
      eligible: [
        { userId: "u1", name: "Asha Rao", roll: "V-01", shift: "morning", why: "Prefers mornings" },
        { userId: "u2", name: "Ravi Kumar", roll: "V-02", shift: "evening", why: "Prefers evenings" },
      ],
    },
  ],
});

describe("BoardFreeSlots", () => {
  it("says so calmly when there are no free seats", () => {
    render(<BoardFreeSlots data={{ today: "2026-12-22", slots: [] }} cohortId="c1" version={7} write dayAction={vi.fn()} />);
    expect(screen.getByText(/No free OPD seats from tomorrow on/)).toBeTruthy();
  });

  it("lists each free session with its eligible students ranked best fit first", () => {
    render(<BoardFreeSlots data={data()} cohortId="c1" version={7} write dayAction={vi.fn()} />);
    expect(screen.getByText("Free seats")).toBeTruthy();
    expect(screen.getByText(/Wed 23 Dec, morning/)).toBeTruthy();
    expect(screen.getByText("1 of 2 seats free")).toBeTruthy();
    const names = screen.getAllByTestId("opd-free-eligible").map((li) => li.textContent ?? "");
    expect(names[0]).toContain("Asha Rao");
    expect(names[0]).toContain("Prefers mornings");
    expect(names[1]).toContain("Ravi Kumar");
  });

  it("assigning a student sends the same add the student panel sends, then refreshes", async () => {
    const dayAction = vi.fn(async () => ({ ok: true as const, data: { version: 8, row: null } }));
    render(<BoardFreeSlots data={data()} cohortId="c1" version={7} write dayAction={dayAction} />);
    await act(async () => fireEvent.click(screen.getAllByTestId("opd-free-assign")[0]!));
    expect(dayAction).toHaveBeenCalledWith({ cohortId: "c1", action: "add", userId: "u1", date: "2026-12-23", batch: "morning", version: 7 });
    expect(toast.success.mock.calls[0][0]).toContain("added on Wed 23 Dec, morning");
    expect(refresh).toHaveBeenCalled();
  });

  it("read only: the list shows, no Assign", () => {
    render(<BoardFreeSlots data={data()} cohortId="c1" version={7} write={false} dayAction={vi.fn()} />);
    expect(screen.getByText("Asha Rao")).toBeTruthy();
    expect(screen.queryByTestId("opd-free-assign")).toBeNull();
  });
});
