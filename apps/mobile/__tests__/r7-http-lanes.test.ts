import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const plugin = require("../plugins/with-http-lanes") as {
  (config: Record<string, unknown>): { mods?: { android?: { mainApplication?: (c: unknown) => Promise<unknown> } } };
  helperSource: (pkg: string) => string;
  addInstall: (src: string, language: string) => { contents: string; didMerge: boolean };
  MAX_PER_HOST: number;
};

/** MainApplication.kt as the Expo 58 template has it (the part that matters). */
const KT = `package com.vibhapsychology.app

import android.app.Application
import expo.modules.ApplicationLifecycleDispatcher

class MainApplication : Application(), ReactApplication {
  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
    ApplicationLifecycleDispatcher.onApplicationCreate(this)
  }
}
`;

describe("Android http lanes plugin", () => {
  it("installs the factory right after super.onCreate(), before React Native loads, once", () => {
    const once = plugin.addInstall(KT, "kt");
    expect(once.didMerge).toBe(true);
    const lines = once.contents.split("\n").map((l) => l.trim());
    const at = lines.indexOf("VibhaHttpLanes.install(this)");
    expect(at).toBeGreaterThan(lines.indexOf("super.onCreate()"));
    expect(at).toBeLessThan(lines.indexOf("loadReactNative(this)"));
    // A second prebuild does not add it twice.
    const twice = plugin.addInstall(once.contents, "kt");
    expect(twice.contents.match(/VibhaHttpLanes\.install/g)).toHaveLength(1);
    expect(plugin.addInstall(KT.replace("loadReactNative(this)", "loadReactNative(this);"), "java").contents).toContain("VibhaHttpLanes.install(this);");
  });

  it("builds React Native's own client with 16 requests per server", () => {
    const kt = plugin.helperSource("com.vibhapsychology.app");
    expect(plugin.MAX_PER_HOST).toBe(16);
    expect(kt).toContain("package com.vibhapsychology.app");
    expect(kt).toContain("OkHttpClientProvider.setOkHttpClientFactory");
    // Same builder as React Native (no time limits, its cookie jar), same 10 MB cache folder, shared.
    expect(kt).toContain("OkHttpClientProvider.createClientBuilder()");
    expect(kt).toContain('File(context.cacheDir, "http-cache")');
    expect(kt).toContain("10L * 1024 * 1024");
    expect(kt).toContain("dispatcher.maxRequestsPerHost = MAX_PER_HOST");
    expect(kt).not.toMatch(/Timeout\(/);
  });

  it("writes the helper next to MainApplication when prebuild runs the mod", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lanes-"));
    const file = path.join(dir, "MainApplication.kt");
    const cfg = plugin({ name: "x", slug: "x" });
    const mod = cfg.mods?.android?.mainApplication;
    expect(typeof mod).toBe("function");
    const out = (await mod!({ name: "x", slug: "x", modResults: { path: file, language: "kt", contents: KT }, modRequest: { platform: "android", modName: "mainApplication", projectRoot: dir, platformProjectRoot: dir, introspect: false } })) as { modResults: { contents: string } };
    expect(out.modResults.contents).toContain("VibhaHttpLanes.install(this)");
    expect(fs.readFileSync(path.join(dir, "VibhaHttpLanes.kt"), "utf8")).toContain("object VibhaHttpLanes");
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("leaves a MainApplication it cannot read alone", async () => {
    const cfg = plugin({ name: "x", slug: "x" });
    const src = "class MainApplication {}";
    const out = (await cfg.mods!.android!.mainApplication!({ modResults: { path: "", language: "kt", contents: src }, modRequest: { platform: "android", modName: "mainApplication", projectRoot: "/", platformProjectRoot: "/", introspect: false } })) as { modResults: { contents: string } };
    expect(out.modResults.contents).toBe(src);
  });
});
