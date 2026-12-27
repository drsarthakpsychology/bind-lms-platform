import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { FAQ } from "@/components/home/content";
import { LEGAL } from "@/lib/legal-constants";
import sitemap from "@/app/sitemap";
import { publicPageMeta } from "./page-meta";
import { startFacts, upcomingStart, type AnnouncedStart } from "./next-start";
import { breadcrumbNode, faqNode, internshipCourseNode, jsonLdText, leadNode, organizationNode, websiteNode } from "./structured-data";

vi.mock("server-only", () => ({}));

const START: AnnouncedStart = { cohort: "Cohort X", long: "First week of March 2030", short: "Mar 2030", month: "March", lastDay: "2030-03-07" };
const at = (iso: string) => new Date(iso);

describe("start date", () => {
  it("shows an announced date until the end of its last day in India", () => {
    expect(upcomingStart(at("2030-03-07T23:59:00+05:30"), START)).toBe(START);
    expect(startFacts(at("2030-03-01T10:00:00+05:30"), START).starts).toBe("First week of March 2030");
  });

  it("drops every trace of a date that has passed, or when none is announced", () => {
    for (const f of [startFacts(at("2030-03-08T00:01:00+05:30"), START), startFacts(at("2030-01-01"), null)]) {
      expect(JSON.stringify(f)).not.toMatch(/March|2030|Cohort X/);
    }
  });

  it("no public page writes a start date of its own", () => {
    for (const f of ["src/components/home/content.ts", "src/components/home/home-page.tsx", "src/app/psychology-internship/page.tsx", "src/app/waitlist/page.tsx"]) {
      expect(readFileSync(join(process.cwd(), f), "utf8")).not.toMatch(/week of \w+ 20\d\d|See you in \w+!/);
    }
  });
});

describe("share cards", () => {
  it("every page has its own words, its own address and a picture that exists", () => {
    const m = publicPageMeta({ title: "T", description: "D", path: "/free" });
    expect(m.openGraph).toMatchObject({ title: "T", description: "D", url: "/free", images: [{ url: "/opengraph-image.jpg" }] });
    expect(m.alternates?.canonical).toBe("/free");
    expect(existsSync(join(process.cwd(), "src/app/opengraph-image.jpg"))).toBe(true);
  });

  it("every indexable public page uses it", () => {
    for (const p of ["", "psychology-internship/", "waitlist/", "free/", "free/help/", "free/tests/[id]/", "free/calm/[id]/", "policies/", "policies/[slug]/", "delete-account/"]) {
      expect(readFileSync(join(process.cwd(), `src/app/${p}page.tsx`), "utf8"), p).toContain("publicPageMeta(");
    }
  });
});

describe("structured data", () => {
  const nodes = [organizationNode("d"), websiteNode(), leadNode(), faqNode(), internshipCourseNode("n", "d"), breadcrumbNode([{ name: "Free", path: "/free" }])];
  const text = jsonLdText(nodes);

  it("is valid JSON that cannot close its script tag", () => {
    expect(JSON.parse(text)["@graph"]).toHaveLength(6);
    expect(jsonLdText([{ x: "</script>" }])).not.toContain("</script>");
  });

  it("claims no rating, review, price, start date or other organisation", () => {
    expect(text).not.toMatch(/aggregateRating|"review"|"price"|startDate|Healing/i);
  });

  it("matches the school's own records", () => {
    expect(organizationNode("d").telephone).toBe(LEGAL.phone);
    for (const part of ["M2, Mahakant Complex, Ellisbridge, Paldi", "Ahmedabad", "Gujarat", "380007"]) {
      expect(LEGAL.registeredAddress).toContain(part);
      expect(JSON.stringify(organizationNode("d").address)).toContain(part);
    }
    expect(faqNode().mainEntity).toHaveLength(FAQ.length);
    expect(FAQ.find((f) => f.q.includes("age limit"))?.a).toContain(String(LEGAL.minimumAge));
  });
});

describe("sitemap and IndexNow", () => {
  it("lists each page once, on the real address, never with a future date", () => {
    const rows = sitemap();
    const urls = rows.map((r) => r.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const r of rows) {
      expect(r.url).toMatch(/^https:\/\/vibhapsychology\.com\//);
      expect(new Date(r.lastModified as Date).getTime()).toBeLessThanOrEqual(Date.now());
    }
  });

  it("the key file and the script hold the same key", () => {
    const key = readFileSync(join(process.cwd(), "scripts/indexnow.mjs"), "utf8").match(/KEY = "([0-9a-f]{32})"/)![1];
    expect(readdirSync(join(process.cwd(), "public"))).toContain(`${key}.txt`);
    expect(readFileSync(join(process.cwd(), `public/${key}.txt`), "utf8").trim()).toBe(key);
  });
});
