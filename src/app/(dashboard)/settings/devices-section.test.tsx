// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let release: (v: { error: string | null }) => void = () => undefined;
const one = vi.fn(() => new Promise<{ error: string | null }>((ok) => (release = ok)));
const all = vi.fn(async () => ({ error: null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("./device-actions", () => ({ signOutOneDevice: (...a: unknown[]) => one(...(a as [])), signOutOtherDevices: () => all() }));

import { DevicesSection } from "./devices-section";

const lines = [
  { kind: "browser" as const, id: "0123456789abcdef", name: "Chrome on Windows", detail: "This browser", current: true },
  { kind: "browser" as const, id: "fedcba9876543210", name: "Safari on Mac", detail: "Last seen 5 Dec, 3:40 pm", current: false },
  { kind: "phone" as const, id: "r1", name: "Pixel 8 (Android app)", detail: "Last seen 5 Dec, 9:10 am", current: false },
];

describe("DevicesSection", () => {
  it("lists each device; this browser cannot be signed out from here", () => {
    render(<DevicesSection lines={lines} browsersReady />);
    expect(screen.getByText("You are here")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Sign out" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Sign out all other devices" })).toBeInTheDocument();
  });

  it("shows pending at once and ignores a second tap", async () => {
    render(<DevicesSection lines={lines} browsersReady />);
    const [first] = screen.getAllByRole("button", { name: "Sign out" });
    fireEvent.click(first);
    fireEvent.click(first);
    expect(screen.getByText("Signing out…")).toBeInTheDocument();
    expect(one).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Sign out all other devices" })).toBeDisabled();
    await act(async () => release({ error: null }));
    expect(one).toHaveBeenCalledWith("browser", "fedcba9876543210");
  });

  it("only this browser: no sign-out-all button", () => {
    render(<DevicesSection lines={[lines[0]]} browsersReady />);
    expect(screen.queryByRole("button", { name: "Sign out all other devices" })).toBeNull();
  });
});
