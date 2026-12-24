/**
 * Play Store build settings. The audio plugin adds a background media service and
 * FOREGROUND_SERVICE permissions unless told not to (Google Play then wants a declaration),
 * and the app never plays or records with the screen off.
 */
import type { ConfigContext, ExpoConfig } from "expo/config";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const make = require("../app.config").default as (ctx: ConfigContext) => ExpoConfig;
const config = make({ config: {} as ExpoConfig, projectRoot: __dirname } as ConfigContext);

function pluginOptions(name: string): Record<string, unknown> {
  const entry = (config.plugins ?? []).find((p) => (Array.isArray(p) ? p[0] : p) === name);
  return (Array.isArray(entry) ? (entry[1] as Record<string, unknown>) : {}) ?? {};
}

describe("play build settings", () => {
  it("the audio plugin adds no background service", () => {
    const o = pluginOptions("expo-audio");
    expect(o.enableBackgroundPlayback).toBe(false);
    expect(o.enableBackgroundRecording).toBe(false);
    expect(typeof o.microphonePermission).toBe("string");
  });
  it("no foreground service permission is asked for", () => {
    const asked = (config.android?.permissions ?? []).map(String);
    expect(asked.filter((p) => p.includes("FOREGROUND_SERVICE"))).toEqual([]);
  });
  it("keeps what the screenshot blocker needs to start (Android 14 closes the app without it)", () => {
    const blocked = (config.android?.blockedPermissions ?? []).map(String);
    expect(blocked).not.toContain("android.permission.DETECT_SCREEN_CAPTURE");
  });
  it("video stays without background playback", () => {
    expect(pluginOptions("expo-video").supportsBackgroundPlayback).toBe(false);
  });
  it("the app's data is not backed up", () => {
    expect(config.android?.allowBackup).toBe(false);
  });
});
