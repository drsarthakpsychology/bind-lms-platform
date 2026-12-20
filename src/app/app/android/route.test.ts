import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const fake = vi.hoisted(() => ({
  latest: null as null | { key: string },
  allowed: true,
  limitKeys: [] as string[],
  signed: [] as string[],
}));
vi.mock("@/lib/rate-limit", () => ({
  rateLimitWrite: vi.fn(async (key: string) => {
    fake.limitKeys.push(key);
    return fake.allowed;
  }),
}));
vi.mock("@/lib/app-download/r2-store", () => ({
  readPublishedApk: vi.fn(async () => fake.latest),
  signApkUrl: vi.fn(async (key: string) => {
    fake.signed.push(key);
    return `https://acct.r2.cloudflarestorage.com/bucket/${key}?X-Amz-Signature=abc`;
  }),
}));

import { GET } from "./route";

const call = () => GET(new Request("https://vibhapsychology.com/app/android", { headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" } }));

beforeEach(() => {
  fake.latest = null;
  fake.allowed = true;
  fake.limitKeys = [];
  fake.signed = [];
});

describe("/app/android", () => {
  it("sends people to the calm /app page when nothing is published", async () => {
    const r = await call();
    expect(r.status).toBe(307);
    expect(r.headers.get("location")).toBe("https://vibhapsychology.com/app");
    expect(fake.signed).toEqual([]);
  });

  it("redirects to a signed link for the published APK", async () => {
    fake.latest = { key: "app/android/vibha-31.apk" };
    const r = await call();
    expect(r.status).toBe(302);
    expect(r.headers.get("location")).toContain("app/android/vibha-31.apk");
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(fake.signed).toEqual(["app/android/vibha-31.apk"]);
    expect(fake.limitKeys).toEqual(["apk-download:203.0.113.9"]);
  });

  it("slows down one address that asks too often", async () => {
    fake.latest = { key: "app/android/vibha-31.apk" };
    fake.allowed = false;
    const r = await call();
    expect(r.status).toBe(429);
    expect(r.headers.get("retry-after")).toBe("600");
    expect(await r.text()).not.toMatch(/[\u2013\u2014]/);
    expect(fake.signed).toEqual([]);
  });
});
