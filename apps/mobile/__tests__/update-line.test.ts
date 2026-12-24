import { storeUrlOf } from "@/lib/store-url";
import { newerBuild } from "@/screens/update-line";

describe("New version ready", () => {
  it("only for a build above this one, so the saved answer never shows right after an update", () => {
    const u = { build: 306, url: "https://vibhapsychology.com/app" };
    expect(newerBuild(u, "305")).toBe(u.url);
    expect(newerBuild(u, "306")).toBeNull();
    for (const x of [null, undefined, {}, { build: "999", url: u.url }, { build: 999, url: "javascript:1" }]) expect(newerBuild(x, "305")).toBeNull();
  });
});

describe("the update address by phone", () => {
  it("takes the one for this phone from what the server sends", () => {
    const both = { android: "https://vibhapsychology.com/app", ios: null };
    expect(storeUrlOf(both, "android")).toBe(both.android);
    expect(storeUrlOf(both, "ios")).toBeNull();
    expect(storeUrlOf({ ...both, ios: "https://apps.apple.com/app/id1" }, "ios")).toBe("https://apps.apple.com/app/id1");
    expect(storeUrlOf("https://play.google.com/x", "android")).toBe("https://play.google.com/x");
    expect(storeUrlOf("https://play.google.com/x", "ios")).toBeNull();
    expect(storeUrlOf(undefined, "android")).toBeNull();
  });
});
