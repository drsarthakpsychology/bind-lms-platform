// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FlagToggle } from "./flag-toggle";

vi.mock("@/lib/haptics", () => ({ haptic: () => undefined }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Hiding a feature asks first (website)", () => {
  it("Hidden asks; Keep it sends nothing; Hide saves", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<FlagToggle flagKey="osce" label="OSCE" status="unlocked" v2 />);
    fireEvent.click(screen.getByRole("button", { name: "Hidden" }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText(/Hide OSCE\? Students stop seeing it/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.queryByText(/Hide OSCE\?/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Hidden" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Hide" }));
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)).toEqual({ key: "osce", status: "off" });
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
