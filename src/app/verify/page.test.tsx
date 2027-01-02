import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));
vi.mock("server-only", () => ({}));
vi.mock("@/components/front/plain-page", async () => {
  const { firstFacts, frontView } = await import("@/lib/front/facts");
  return { siteView: async () => frontView(firstFacts(Date.now()), Date.now()), PlainPage: (p: { children: React.ReactNode }) => p.children };
});
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import VerifyPage, { metadata } from "./page";

const open = async (q: Record<string, string | string[]> = {}) => renderToStaticMarkup(await VerifyPage({ searchParams: Promise.resolve(q) }));

describe("/verify", () => {
  it("is one plain form that needs no script, and is not indexed", async () => {
    const h = await open();
    expect(h).toMatch(/<form [^>]*action="\/verify" method="get"/);
    expect(h.match(/<input/g)).toHaveLength(1);
    expect(h).toMatch(/<label[^>]*for="number"[^>]*>Certificate number<\/label>/);
    expect(h).toContain('name="number"');
    expect(h).not.toContain('role="alert"');
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
  it.each(["vibha 7k3m 9q2p xw4t", "https://vibhapsychology.com/verify/VIBHA-7K3M-9Q2P-XW4T"])("opens the check for %s", async (number) => {
    await expect(open({ number })).rejects.toThrow("to /verify/VIBHA-7K3M-9Q2P-XW4T");
  });
  it("says a part of a number is not enough, keeps what was typed, and shows no number of its own", async () => {
    const h = await open({ number: "VIBHA-7K3M" });
    expect(h).toContain("This is not a full certificate number");
    expect(h).toContain('value="VIBHA-7K3M"');
    expect(h).not.toMatch(/VIBHA-[0-9A-Z]{4}-[0-9A-Z]{4}/);
    expect(await open({ number: " " })).toContain("Type the number first.");
    expect(await open({ number: ["a", "b"] })).not.toContain('role="alert"');
  });
  it("prints what was typed as text, never as code", async () => {
    expect(await open({ number: '"><script>alert(1)</script>' })).not.toContain("<script>");
  });
});
