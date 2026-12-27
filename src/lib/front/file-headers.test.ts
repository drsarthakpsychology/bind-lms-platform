import { unstable_getResponseFromNextConfig as fromConfig } from "next/experimental/testing/server";
import { describe, expect, it, vi } from "vitest";
import nextConfig from "../../../next.config";

// Next.js looks for it there as soon as it is loaded (its own server puts it there first).
await vi.hoisted(async () => Object.assign(globalThis, { AsyncLocalStorage: (await import("node:async_hooks")).AsyncLocalStorage }));

const LIVE = "vibhapsychology.com";
const headersOf = async (path: string) => (await fromConfig({ url: `https://${LIVE}${path}`, nextConfig })).headers;
const SECURITY = ["content-security-policy", "x-frame-options", "x-content-type-options", "referrer-policy", "strict-transport-security", "cross-origin-opener-policy", "cross-origin-resource-policy", "permissions-policy"];

describe("files of the public pages", () => {
  it("pictures and fonts are kept for a day, scripts and pages are not", async () => {
    for (const p of ["/front/scenes/clinic-wide-day.webp", "/front/rooms/desk.svg", "/front/fonts/archivo.woff2", "/front/city/stills/wide-day.webp"]) {
      expect((await headersOf(p)).get("cache-control"), p).toBe("public, max-age=86400, stale-while-revalidate=604800");
    }
    for (const p of ["/front/page.js", "/front/city/play.js", "/dashboard", "/"]) expect((await headersOf(p)).get("cache-control"), p).toBeNull();
  });

  it("they and the app manifest keep every security header", async () => {
    for (const p of ["/front/fonts/archivo.woff2", "/manifest.webmanifest"]) {
      const h = await headersOf(p);
      for (const name of SECURITY) expect(h.get(name), `${p} ${name}`).toBeTruthy();
    }
  });
});
