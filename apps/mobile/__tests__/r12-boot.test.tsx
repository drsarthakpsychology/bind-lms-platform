import { act, renderHook, screen } from "@testing-library/react-native";
import * as React from "react";

import { dur } from "@/motion";
import { BOOT_LINE, BootVeil, BootWait, hideSplash, resetSplashForTests, useSplashHandoff } from "@/screens/auth/boot";
import { render } from "./utils";

const mockHide = jest.fn(async () => undefined);
jest.mock("expo-splash-screen", () => ({
  hideAsync: () => mockHide(),
  preventAutoHideAsync: jest.fn(async () => undefined),
  // Kept on the global: the options are set once while the module loads, before this file's own consts exist.
  setOptions: (o: unknown) => void ((globalThis as { splashOptions?: unknown[] }).splashOptions ??= []).push(o),
}));

/**
 * Round 12, launch hand-off: the splash fades into the app, is hidden exactly
 * once, and a boot over a second shows the brand wait on blue instead of an
 * empty frame.
 */
describe("launch hand-off", () => {
  beforeEach(() => {
    resetSplashForTests();
    mockHide.mockClear();
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it("asks the native splash to fade out, as long as an entry", () => {
    // Set once when the module loads.
    expect((globalThis as { splashOptions?: unknown[] }).splashOptions).toEqual([{ duration: dur.splashOut, fade: true }]);
  });

  it("a fast boot hides the splash once and never shows the boot view", async () => {
    const { result, rerender } = await renderHook(({ ready }: { ready: boolean }) => useSplashHandoff(ready), { initialProps: { ready: false } });
    await act(async () => jest.advanceTimersByTime(dur.waitHint / 2));
    expect(result.current).toEqual({ slow: false, veil: false });
    expect(mockHide).not.toHaveBeenCalled();
    await rerender({ ready: true });
    expect(result.current).toEqual({ slow: false, veil: false });
    await rerender({ ready: true });
    expect(mockHide).toHaveBeenCalledTimes(1);
  });

  it("a slow boot hides the splash at one second, shows the boot view, then veils the ready app; still hidden once", async () => {
    const { result, rerender } = await renderHook(({ ready }: { ready: boolean }) => useSplashHandoff(ready), { initialProps: { ready: false } });
    await act(async () => jest.advanceTimersByTime(dur.waitHint));
    expect(result.current.slow).toBe(true);
    expect(mockHide).toHaveBeenCalledTimes(1);
    await rerender({ ready: true });
    expect(result.current).toEqual({ slow: false, veil: true });
    expect(mockHide).toHaveBeenCalledTimes(1);
  });

  it("the crash reset path can still hide a splash that was never hidden, and only once", () => {
    hideSplash();
    hideSplash();
    expect(mockHide).toHaveBeenCalledTimes(1);
  });

  it("the slow-boot view: wordmark, brand wait and one plain line, read as a progress bar", async () => {
    await render(<BootWait />);
    const view = screen.getByTestId("boot-wait");
    expect(view.props.accessibilityRole).toBe("progressbar");
    expect(view.props.accessibilityLabel).toBe(BOOT_LINE);
    expect(BOOT_LINE).toBe("Opening VIBHA");
    expect(screen.getByText(BOOT_LINE)).toBeTruthy();
  });

  it("the veil clears itself after the fade and never takes a press", async () => {
    await render(<BootVeil />);
    expect(screen.getByTestId("boot-wait", { includeHiddenElements: true })).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(dur.splashOut + dur.state));
    expect(screen.queryByTestId("boot-wait", { includeHiddenElements: true })).toBeNull();
  });
});
