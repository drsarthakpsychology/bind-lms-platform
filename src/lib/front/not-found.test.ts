import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));
vi.mock("@sentry/nextjs", () => ({ withSentryConfig: (c: unknown) => c }));

import nextConfig from "../../../next.config";
import { firstFacts } from "./facts";
import { notFoundHtml } from "./not-found";

describe("Page not found", () => {
  it("is the website with one way on; not for search engines, and a signed-in person is not sent away", async () => {
    const h = await notFoundHtml(firstFacts(Date.now()));
    expect(h).toContain("<h1>Page not found</h1>");
    expect(h).toContain('href="/go/home"');
    expect(h).toContain('id="menu"');
    expect(h).toContain("noindex");
    expect(h).not.toContain("data-live");
    expect(h).not.toContain("canonical");
    expect(h).not.toContain('class="s-bar"');
  });
  it("takes the addresses that are no page, never those of the app's own answers", async () => {
    const r = await nextConfig.rewrites!();
    const { source, destination } = (r as { fallback: { source: string; destination: string }[] }).fallback[0]!;
    expect(destination).toBe("/site/not-found");
    const re = new RegExp(`^${source.replace("/:path(", "/(")}$`);
    for (const p of ["/nothing", "/a/b", "/admin/nothing"]) expect(re.test(p), p).toBe(true);
    for (const p of ["/api/x", "/_next/x", "/front/photos/1-s.webp"]) expect(re.test(p), p).toBe(false);
  });
  it("/training leads to the page of the internship", async () => {
    expect(await nextConfig.redirects!()).toContainEqual({ source: "/training", destination: "/psychology-internship", permanent: false });
  });
});
