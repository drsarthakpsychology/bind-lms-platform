/**
 * The new app is built beside today's (VIBHA_LOOK=next). On Android it must be an app of its own, so it can
 * never install over the live one or take its links; on iPhone, where nothing is live, it has the real id.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import type { ConfigContext, ExpoConfig } from "expo/config";

function build(look: string | undefined, firebase?: string, place?: string): ExpoConfig {
  const before = { look: process.env.VIBHA_LOOK, place: process.env.VIBHA_PLACE, file: process.env.GOOGLE_SERVICES_FILE };
  const set = (key: string, value: string | undefined) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  };
  let dir: string | null = null;
  try {
    set("VIBHA_LOOK", look);
    set("VIBHA_PLACE", place);
    if (firebase) {
      dir = fs.mkdtempSync(path.join(os.tmpdir(), "vibha-firebase-"));
      const file = path.join(dir, "google-services.json");
      fs.writeFileSync(file, JSON.stringify({ client: firebase.split(" ").map((id) => ({ client_info: { android_client_info: { package_name: id } } })) }));
      set("GOOGLE_SERVICES_FILE", file);
    }
    let out: ExpoConfig | null = null;
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const make = require("../app.config").default as (ctx: ConfigContext) => ExpoConfig;
      out = make({ config: {} as ExpoConfig, projectRoot: __dirname } as ConfigContext);
    });
    return out as unknown as ExpoConfig;
  } finally {
    set("VIBHA_LOOK", before.look);
    set("VIBHA_PLACE", before.place);
    set("GOOGLE_SERVICES_FILE", before.file);
    if (dir) fs.rmSync(dir, { recursive: true });
  }
}
const LIVE = "com.vibhapsychology.app";

describe("the new app's build", () => {
  it.each([undefined, "", "today"])("without the word next (%p) it is exactly today's app", (look) => {
    const c = build(look);
    expect([c.name, c.scheme, c.android?.package, c.ios?.bundleIdentifier]).toEqual(["Vibha Psychology", "vibha", LIVE, LIVE]);
    expect(c.android?.intentFilters).toHaveLength(1);
    expect(c.plugins?.[0]).toBe("expo-router");
  });

  it("on Android it stands beside the live app: own name, id and link word, and no website links", () => {
    const c = build("next");
    expect([c.name, c.scheme, c.android?.package]).toEqual(["Vibha Psychology", "vibhanew", `${LIVE}.next`]);
    expect(c.android?.intentFilters).toEqual([]);
    expect(c.plugins?.[0]).toEqual(["expo-router", { root: "app-next" }]);
  });

  it("in place of today's app it has the live id, link word and links, with the new pages", () => {
    const [now, c] = [build(undefined, LIVE), build("next", LIVE, "instead")];
    expect(c.android?.package).toBe(LIVE);
    expect(c.scheme).toBe("vibha");
    expect(c.android).toEqual({ ...now.android, googleServicesFile: expect.any(String) });
    expect(c.ios).toEqual(now.ios);
    expect(c.plugins?.[0]).toEqual(["expo-router", { root: "app-next" }]);
    expect(c.extra?.beside).toBeUndefined();
  });

  it("stands beside today's app unless the exact word is said, and the place alone changes nothing", () => {
    for (const place of [undefined, "", "beside", "Instead", "yes"]) {
      const c = build("next", undefined, place);
      expect([c.android?.package, c.extra?.beside]).toEqual([`${LIVE}.next`, true]);
    }
    expect(JSON.stringify(build(undefined, undefined, "instead"))).toBe(JSON.stringify(build(undefined)));
  });

  it("on iPhone it has the real id, name and links", () => {
    const c = build("next");
    expect(c.ios?.bundleIdentifier).toBe(LIVE);
    expect(c.ios?.scheme).toBe("vibha");
    expect(c.ios?.infoPlist?.CFBundleDisplayName).toBe("Vibha Psychology");
    expect(c.ios?.associatedDomains).toContain("applinks:vibhapsychology.com");
  });

  it("keeps every protection and permission text of today's app", () => {
    const [a, b] = [build(undefined), build("next")];
    expect(b.android?.permissions).toEqual(a.android?.permissions);
    expect(b.android?.blockedPermissions).toEqual(a.android?.blockedPermissions);
    expect(b.android?.allowBackup).toBe(false);
    expect(b.ios?.privacyManifests).toEqual(a.ios?.privacyManifests);
    // The router (first) and the fonts (second) differ, nothing else.
    expect(b.plugins?.slice(2)).toEqual(a.plugins?.slice(2));
  });

  it("uses a Firebase file only when it knows the new app, because Android stops the build otherwise", () => {
    expect(build("next", LIVE).android?.googleServicesFile).toBeUndefined();
    expect(build("next", `${LIVE} ${LIVE}.next`).android?.googleServicesFile).toBeTruthy();
    expect(build(undefined, LIVE).android?.googleServicesFile).toBeTruthy();
  });
});
