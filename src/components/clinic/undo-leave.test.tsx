// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const door = vi.hoisted(() => ({ undoLeave: vi.fn(async () => ({ ok: true as const, data: { message: "You are in since 11:02 am." } })) }));
vi.mock("@/app/(dashboard)/_clinic/bridge", () => door);
import { UndoLeave } from "./undo-leave";

describe("Leave pressed by mistake, on the website", () => {
  it("Undo is there until the 5 minutes are over", async () => {
    vi.useFakeTimers({ now: Date.parse("2026-12-28T06:31:00Z") });
    render(<UndoLeave sessionId="s1" outAt="2026-12-28T06:30:00Z" until="2026-12-28T06:35:00Z" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Undo" })));
    expect(door.undoLeave).toHaveBeenCalledWith("s1");
    expect(refresh).toHaveBeenCalled();
    refresh.mockClear();
    act(() => void vi.advanceTimersByTime(4 * 60_000));
    expect(screen.queryByRole("button")).toBeNull();
    expect(refresh).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
