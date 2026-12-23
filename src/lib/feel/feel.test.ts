// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { haptic } from "@/lib/haptics";
import { readFeel, writeFeel } from "./prefs";

const vibrate = vi.fn();
beforeEach(() => {
  localStorage.clear();
  vibrate.mockClear();
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
});
afterEach(() => window.history.replaceState(null, "", "/"));

describe("vibration and sound", () => {
  it("vibration starts on, sound starts off, and each has its own switch", () => {
    expect([readFeel("vibration"), readFeel("sound")]).toEqual([true, false]);
    haptic("tap");
    expect(vibrate).toHaveBeenCalledTimes(1);
    writeFeel("vibration", false);
    haptic("tap");
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(readFeel("sound")).toBe(false);
  });
  it.each(["/study/m1/s1", "/prep/mock/paper-1", "/attendance/scan", "/admin/clinic/session/9", "/admin/clinic/attendance"])("%s stays silent", (path) => {
    window.history.replaceState(null, "", path);
    haptic("success");
    expect(vibrate).not.toHaveBeenCalled();
  });
});
