import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { firstFacts, mediaOf } from "./facts";
import { factsPlaces, frontRoutes } from "./live";
import { FRONT_PAGES, pageHtml, type FrontPath } from "./pages";
import { homeHtml } from "./render";

const f = firstFacts(Date.parse("2026-12-28T10:00:00+05:30"));

describe("the one switch", () => {
  it("off: nothing at the old addresses changes, the new ones stay away from search engines", async () => {
    expect(frontRoutes(false)).toEqual({ redirects: [], rewrites: [] });
    const home = await homeHtml("/new-home", f);
    expect(home).toContain("noindex, nofollow");
    expect(home).not.toContain("data-live");
    for (const p of Object.keys(FRONT_PAGES) as FrontPath[]) expect(await pageHtml(p, f, undefined, false)).toContain("noindex, nofollow");
  });

  it("on: / and the two old addresses show the new pages, the trial addresses lead there, and all may be found", async () => {
    const { redirects, rewrites } = frontRoutes(true);
    expect(rewrites).toEqual([
      { source: "/", destination: "/new-home" },
      { source: "/psychology-internship", destination: "/site/psychology-internship" },
      { source: "/free", destination: "/site/free" },
      { source: "/waitlist", destination: "/site/waitlist" },
    ]);
    expect(redirects).toEqual([
      { source: "/new-home", destination: "/", permanent: false },
      { source: "/site/:page(psychology-internship|free|waitlist)", destination: "/:page", permanent: false },
      { source: "/site/free/:path+", destination: "/free/:path+", permanent: false },
    ]);
    const home = await homeHtml("/", f);
    expect(home).toContain('content="index, follow"');
    expect(home).toContain('rel="canonical" href="https://vibhapsychology.com/"');
    expect(home).toContain('data-live="1"');
    for (const p of Object.keys(FRONT_PAGES) as FrontPath[]) {
      const h = await pageHtml(p, f, undefined, true);
      expect(h).toContain('content="index, follow"');
      expect(h).not.toContain("noindex");
    }
  });
});

describe("old addresses", () => {
  it("lead to the right page, before and after the switch", async () => {
    const { default: config } = await import("../../../next.config");
    const list = await config.redirects!();
    const to = (from: string) => list.find((r) => r.source === from || (r.source === "/:page(internship|internships)" && /^\/internships?$/.test(from)))?.destination;
    expect(["/enquire", "/internship", "/internships", "/privacy", "/privacy-policy", "/terms", "/terms-and-conditions", "/refund-policy"].map(to)).toEqual([
      "/waitlist", "/psychology-internship", "/psychology-internship", "/policies/privacy", "/policies/privacy", "/policies/terms", "/policies/terms", "/policies/refund",
    ]);
  });
  it("parts of the old homepage lead to their new page or keep their place", async () => {
    const script = readFileSync(join(process.cwd(), "public/front/site.js"), "utf8");
    const moved = Object.fromEntries([...script.match(/const MOVED = \{(.*)\};/)![1]!.matchAll(/"?([\w-]+)"?: "([^"]+)"/g)].map((m) => [m[1]!, m[2]!]));
    const home = await homeHtml("/", f);
    for (const id of ["programme", "patients", "curriculum", "disorders", "in-depth", "week", "faq", "free", "play"]) {
      const [path, part] = moved[id]!.split("#");
      const h = await pageHtml(path as FrontPath, f, undefined, true);
      if (part) expect(h, moved[id]).toContain(`id="${part}"`);
    }
    for (const id of ["faculty", "fees", "apply"]) expect(home, id).toContain(`id="${id}"`);
  });
});

describe("what the admin page says about the facts", () => {
  it("is true before and after the switch", () => {
    expect(factsPlaces(false)).toContain("The present website does not use these facts yet.");
    expect(factsPlaces(true)).toContain("Visitors read these facts on the homepage");
    expect(factsPlaces(true)).not.toContain("not use these facts yet");
  });
});

describe("students' own words", () => {
  it("are shown whole: every answer that was agreed, under its question, never one of them alone", async () => {
    const m = mediaOf([{ id: "1", name: null, words: [{ question: "Before my first patient", text: "I was afraid of silence." }, { question: "What I can do now", text: "I can wait." }] }]);
    const h = await homeHtml("/new-home", f, m);
    for (const t of ["Before my first patient", "I was afraid of silence.", "What I can do now", "I can wait."]) expect(h).toContain(t);
    expect(h).toContain("What students say");
    expect(await homeHtml("/new-home", f, mediaOf([]))).not.toContain("What students say");
  });
});
