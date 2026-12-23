import { act, renderHook } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { useIsFocused } from "expo-router";

import { haptic, planHaptic, resetHapticGap, type HapticKind } from "@/lib/haptics";
import { feelIsQuiet, useQuietFeel } from "@/lib/quiet";
import { loadSettings, settingsStore, vibrationOn } from "@/lib/settings";
import { sound } from "@/lib/sound";
import { prefs } from "@/lib/storage";

const KINDS: HapticKind[] = ["select", "tap", "success", "wrong", "warn"];
const sel = Haptics.selectionAsync as jest.Mock;
const imp = Haptics.impactAsync as jest.Mock;
const note = Haptics.notificationAsync as jest.Mock;
const eng = Haptics.performAndroidHapticsAsync as jest.Mock;
const all = () => [sel, imp, note, eng].reduce((n, m) => n + m.mock.calls.length, 0);

beforeEach(() => {
  [sel, imp, note, eng].forEach((m) => m.mockClear());
  resetHapticGap();
  settingsStore.set({ haptics: true });
});

describe("vibration", () => {
  it("is one switch: on by default, and older choices are kept as on or off", async () => {
    expect([undefined, true, "light", "strong", false, "off"].map(vibrationOn)).toEqual([true, true, true, true, false, false]);
    await prefs.set("vibha.settings.v1", JSON.stringify({ haptics: "off" }));
    await loadSettings();
    expect(settingsStore.get().haptics).toBe(false);
    await prefs.set("vibha.settings.v1", JSON.stringify({ haptics: "medium" }));
    await loadSettings();
    expect(settingsStore.get().haptics).toBe(true);
    await prefs.remove("vibha.settings.v1");
  });

  it("off plays nothing", () => {
    settingsStore.set({ haptics: false });
    KINDS.forEach((k) => haptic[k]());
    expect(all()).toBe(0);
  });

  it("each moment feels different, Android stays on the phone's own touch engine, the web plays nothing", () => {
    for (const os of ["ios", "android"]) expect(new Set(KINDS.map((k) => JSON.stringify(planHaptic(k, os)))).size).toBe(KINDS.length);
    for (const k of KINDS) {
      expect(planHaptic(k, "android")!.via).toBe("engine");
      expect(planHaptic(k, "web")).toBeNull();
    }
  });

  it("drops a pick or a press right after another, but never a result", () => {
    haptic.select();
    haptic.select();
    haptic.tap();
    expect(all()).toBe(1);
    haptic.wrong();
    expect(imp).toHaveBeenCalledWith("rigid");
  });

  it("a failing native call never throws", async () => {
    sel.mockImplementationOnce(async () => {
      throw new Error("no engine");
    });
    expect(() => haptic.select()).not.toThrow();
    await Promise.resolve();
  });
});

describe("quiet screens (a timed test, reading, attendance)", () => {
  it("nothing vibrates or sounds while one is in front, and it all comes back after", async () => {
    const heard = jest.spyOn(sound, "success");
    const screen = await renderHook(({ on }: { on: boolean }) => useQuietFeel(on), { initialProps: { on: true } });
    KINDS.forEach((k) => haptic[k]());
    expect(all()).toBe(0);
    expect(heard).not.toHaveBeenCalled();
    // Another screen opens on top.
    (useIsFocused as jest.Mock).mockReturnValue(false);
    await screen.rerender({ on: true });
    expect(feelIsQuiet()).toBe(false);
    haptic.success();
    expect(note).toHaveBeenCalledTimes(1);
    // The sound helper hears of the same moment.
    expect(heard).toHaveBeenCalledTimes(1);
    (useIsFocused as jest.Mock).mockReturnValue(true);
    await screen.rerender({ on: true });
    expect(feelIsQuiet()).toBe(true);
    await act(async () => void (await screen.unmount()));
    expect(feelIsQuiet()).toBe(false);
    heard.mockRestore();
  });
});
