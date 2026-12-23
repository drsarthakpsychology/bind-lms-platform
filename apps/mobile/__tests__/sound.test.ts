import { createAudioPlayer, setAudioModeAsync } from "expo-audio";

import { haptic, resetHapticGap } from "@/lib/haptics";
import { loadSettings, settingsStore } from "@/lib/settings";
import { quietPlace, soundPlace } from "@/lib/sound";
import { prefs } from "@/lib/storage";

const made = createAudioPlayer as jest.Mock;
const settle = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
};

describe("small sounds", () => {
  beforeEach(() => {
    made.mockClear();
    resetHapticGap();
    soundPlace("/home");
  });

  it("are off until switched on, also for someone updating from an older app", async () => {
    await prefs.set("vibha.settings.v1", JSON.stringify({ haptics: true }));
    await loadSettings();
    expect(settingsStore.get().sounds).toBe(false);
    haptic.success();
    await settle();
    expect(made).not.toHaveBeenCalled();
    await prefs.remove("vibha.settings.v1");
  });

  it("follow silent mode, mix with music, and stay quiet at the clinic and in lectures", async () => {
    settingsStore.set({ sounds: true });
    soundPlace("/clinic/scan");
    haptic.success();
    await settle();
    expect(made).not.toHaveBeenCalled();
    soundPlace("/practise");
    haptic.success();
    await settle();
    expect(made).toHaveBeenCalledTimes(1);
    expect(setAudioModeAsync).toHaveBeenCalledWith(expect.objectContaining({ playsInSilentMode: false, interruptionMode: "mixWithOthers" }));
    settingsStore.set({ sounds: false });
  });

  it("knows the quiet places", () => {
    expect(["/clinic", "/clinic/opd", "/admin/clinic/code/1", "/lecture/l5", "/assignment/a"].every(quietPlace)).toBe(true);
    expect(["/home", "/practise", "/lectures", "/study/m1/test"].some(quietPlace)).toBe(false);
  });
});
