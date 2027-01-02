import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const fake = vi.hoisted(() => ({ latest: null as null | Record<string, unknown> }));
vi.mock("@/lib/app-download/r2-store", () => ({ readPublishedApk: vi.fn(async () => fake.latest) }));
vi.mock("@/components/front/plain-page", async () => {
  const { firstFacts, frontView } = await import("@/lib/front/facts");
  return { siteView: async () => frontView(firstFacts(Date.now()), Date.now()), PlainPage: (p: { children: React.ReactNode }) => p.children };
});
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import AppPage from "./page";

const html = async () => renderToStaticMarkup(await AppPage());

beforeEach(() => {
  fake.latest = null;
});

describe("/app", () => {
  it("says the app will be here soon when nothing is published, with no download button", async () => {
    const h = await html();
    expect(h).toContain("Get the VIBHA app on Android");
    expect(h).toContain("The Android app will be here soon.");
    expect(h).not.toContain('href="/app/android"');
    expect(h).toContain("Coming soon on the App Store. Until then, log in here in your browser.");
    expect(h).toContain('href="/login"');
  });

  it("shows the download button, version and size when published", async () => {
    fake.latest = { versionName: "1.0.0", versionCode: 31, size: 82 * 1024 * 1024, key: "app/android/vibha-31.apk" };
    const h = await html();
    expect(h).toContain('href="/app/android"');
    expect(h).toContain("Download for Android");
    expect(h).toContain("Version 1.0.0 (31), 82 MB");
    expect(h).toContain("allow installs from this browser");
  });

  it("points iPhones at the App Store once its number is set", async () => {
    vi.stubEnv("APPLE_APP_ID", "6740000000");
    const h = await html();
    vi.unstubAllEnvs();
    expect(h).toContain('href="https://apps.apple.com/app/id6740000000"');
    expect(h).not.toContain("Coming soon on the App Store.");
    expect(h).not.toContain('href="/login"');
  });

  it("uses no en or em dashes", async () => {
    fake.latest = { versionName: "1.0.0", versionCode: 31, size: 1024 * 1024, key: "app/android/vibha-31.apk" };
    expect(await html()).not.toMatch(/[\u2013\u2014]/);
  });
});
