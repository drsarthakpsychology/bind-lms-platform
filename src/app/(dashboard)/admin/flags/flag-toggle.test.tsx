// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FlagToggle } from "./flag-toggle";

vi.mock("@/lib/haptics", () => ({ haptic: () => undefined }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const toastMock = vi.hoisted(() => ({ success: vi.fn() }));
vi.mock("sonner", () => ({ toast: toastMock }));

describe("Hiding a feature saves at once, with Undo (website)", () => {
  it("Hidden saves on the tap; Undo on the toast puts back what it was", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    toastMock.success.mockClear();
    render(<FlagToggle flagKey="osce" label="OSCE" status="unlocked" v2 />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Hidden" }));
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)).toEqual({ key: "osce", status: "off" });
    expect(screen.queryByText(/Hide OSCE\?/)).toBeNull();
    const [line, opts] = toastMock.success.mock.calls[0] as [string, { action: { label: string; onClick: () => void } }];
    expect(line).toBe("OSCE is hidden from students.");
    expect(opts.action.label).toBe("Undo");
    await act(async () => {
      opts.action.onClick();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body as string)).toEqual({ key: "osce", status: "unlocked" });
    // Undoing does not offer another Undo.
    expect(toastMock.success).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("says check your internet only when the server was not reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 500 })));
    const { unmount } = render(<FlagToggle flagKey="osce" label="OSCE" status="off" v2 />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Live" }));
    });
    expect(screen.getByRole("alert").textContent).toBe("Not saved, the switch went back. Try again in a minute.");
    unmount();
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))));
    render(<FlagToggle flagKey="osce" label="OSCE" status="off" v2 />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Live" }));
    });
    expect(screen.getByRole("alert").textContent).toMatch(/Could not reach the server: check your internet/);
    vi.unstubAllGlobals();
  });

  it("Live and Unlock save at once", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<FlagToggle flagKey="osce" label="OSCE" status="off" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Live" }));
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});
