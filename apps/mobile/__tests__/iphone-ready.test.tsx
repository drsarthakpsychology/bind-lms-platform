/**
 * iPhone build settings: the texts Apple asks for, the privacy list (the same as the Google Play
 * answers), the link and push set-up, and every module of our own having an iPhone side or a
 * safe answer without one.
 */
import fs from "node:fs";
import path from "node:path";

import type { ConfigContext, ExpoConfig } from "expo/config";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const make = require("../app.config").default as (ctx: ConfigContext) => ExpoConfig;
const config = make({ config: {} as ExpoConfig, projectRoot: __dirname } as ConfigContext);
const app = path.join(__dirname, "..");
const options = (name: string): Record<string, unknown> => {
  const entry = (config.plugins ?? []).find((p) => Array.isArray(p) && p[0] === name) as [string, Record<string, unknown>] | undefined;
  return entry?.[1] ?? {};
};

describe("iPhone build settings", () => {
  it("has a plain text for everything the app asks for, and no long dashes in them", () => {
    const texts = [
      config.ios?.infoPlist?.NSPhotoLibraryAddUsageDescription, // Save Image in the share sheet: iPhone closes the app without it
      options("expo-camera").cameraPermission,
      options("expo-image-picker").cameraPermission,
      options("expo-image-picker").photosPermission,
      options("expo-audio").microphonePermission,
      (config.plugins ?? []).flatMap((p) => (Array.isArray(p) && p[0] === "expo-local-authentication" ? [(p[1] as { faceIDPermission: string }).faceIDPermission] : []))[0],
    ];
    for (const t of texts) {
      expect(typeof t).toBe("string");
      expect(String(t)).toMatch(/^Vibha Psychology /);
      expect(String(t)).not.toMatch(/[–—]/);
    }
  });

  it("the privacy list is the one given to the stores: nothing more, nothing less, no tracking", () => {
    const m = config.ios?.privacyManifests as { NSPrivacyTracking: boolean; NSPrivacyCollectedDataTypes: { NSPrivacyCollectedDataType: string; NSPrivacyCollectedDataTypeLinked: boolean; NSPrivacyCollectedDataTypeTracking: boolean }[] };
    expect(m.NSPrivacyTracking).toBe(false);
    expect(m.NSPrivacyCollectedDataTypes.every((d) => d.NSPrivacyCollectedDataTypeLinked && !d.NSPrivacyCollectedDataTypeTracking)).toBe(true);
    expect(m.NSPrivacyCollectedDataTypes.map((d) => d.NSPrivacyCollectedDataType.replace("NSPrivacyCollectedDataType", "")).sort()).toEqual(
      ["AudioData", "DeviceID", "EmailAddress", "EmailsOrTextMessages", "Name", "OtherUserContent", "PhoneNumber", "PhotosorVideos", "ProductInteraction", "UserID"],
    );
  });

  it("links, push and encryption are ready for the App Store", () => {
    expect(config.ios?.bundleIdentifier).toBe("com.vibhapsychology.app");
    expect(config.ios?.associatedDomains).toContain("applinks:vibhapsychology.com");
    expect(options("expo-notifications").mode).toBe("production");
    expect(config.ios?.infoPlist?.ITSAppUsesNonExemptEncryption).toBe(false);
    expect(config.ios?.infoPlist?.UIBackgroundModes).toBeUndefined();
  });

  it("every module of our own has an iPhone side, or does nothing without one", () => {
    const androidOnly: string[] = [];
    for (const name of fs.readdirSync(path.join(app, "modules"))) {
      const dir = path.join(app, "modules", name);
      const cfg = JSON.parse(fs.readFileSync(path.join(dir, "expo-module.config.json"), "utf8")) as { platforms: string[]; apple?: { modules: string[] } };
      expect(fs.readFileSync(path.join(dir, "src/index.ts"), "utf8")).not.toMatch(/requireNativeModule/);
      if (!cfg.platforms.includes("apple")) {
        androidOnly.push(name);
        continue;
      }
      expect(fs.readdirSync(path.join(dir, "ios")).some((f) => f.endsWith(".podspec"))).toBe(true);
      for (const m of cfg.apple?.modules ?? []) expect(fs.existsSync(path.join(dir, "ios", `${m}.swift`))).toBe(true);
    }
    // Instagram Story straight from the app, and the Android bars and tilt sensor. A new name here needs a safe answer on iPhone.
    expect(androidOnly.sort()).toEqual(["story-share", "system-bars"]);
  });
});
