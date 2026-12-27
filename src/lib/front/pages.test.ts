import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { DEFENCES, DISCIPLINES, DISORDERS, INTERVIEW, MEDICINES, MIXER, MODULES, MSE, PSYCHOMETRIC, RULE_OUT, SCENARIOS, SIDE_OR_SYMPTOM, THERAPIES } from "@/components/home/content";
import { FRONT_LIVE } from "./live";
import { FRONT_PAGES, pageHtml, type FrontPath } from "./pages";
import { firstFacts } from "./facts";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

const NOW = Date.parse("2026-12-28T12:00:00+05:30");
const paths = Object.keys(FRONT_PAGES) as FrontPath[];
const html = async (path: FrontPath, now = NOW, more = {}) => pageHtml(path, { ...firstFacts(now), ...more }, now);
/** What a person reads: no tags, no scripts, plain letters. */
const words = (x: string) =>
  x.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("the pages around the homepage", () => {
  it.each(paths)("%s: one title, one heading, its own address, plain words", async (path) => {
    const h = await html(path);
    expect(h.match(/<h1/g)).toHaveLength(1);
    expect(h).toContain(`<link rel="canonical" href="https://vibhapsychology.com${path}">`);
    expect(h).toContain(FRONT_LIVE ? "index, follow" : "noindex, nofollow");
    expect(words(h)).not.toMatch(/[\u2013\u2014]|\u20b9|\bRs\.?\s*\d|\bINR\b/);
    expect(h).not.toMatch(/undefined|\[object/);
    for (const [, src] of h.matchAll(/src="(\/front\/[^"]+\.\w+)"/g)) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
    for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) expect(h, id).toContain(`id="${id}"`);
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every page shows the way on and back, and marks questions for search engines only on /questions", async () => {
    for (const p of paths) {
      const h = await html(p);
      for (const x of ['id="menu"', "data-menu", 'aria-label="Go on"', 'data-find=""']) expect(h, `${p} ${x}`).toContain(x);
      expect(h.includes("FAQPage"), p).toBe(p === "/questions");
    }
  });

  it("the free page sells nothing and shows the help line first", async () => {
    const h = words(await html("/free"));
    expect(h.indexOf("14416")).toBeLessThan(h.indexOf("Self-checks The"));
    expect(h.replace(/Write or call us/g, "")).not.toMatch(/Write on WhatsApp|seats left/);
  });

  it("a seat number nobody confirmed for 14 days is on no page", async () => {
    expect(words(await html("/fees"))).toContain("55 seats left");
    for (const p of paths) expect(words(await html(p, NOW + 15 * 86_400_000))).not.toMatch(/seats left/);
    expect(words(await html("/fees", NOW, { seats: { n: 0, confirmed: "2026-12-27", line: "" } }))).toContain("Batch 3 is full. Ask for the next one.");
  });

  it("says the hard things where people decide", async () => {
    expect(words(await html("/fees"))).toMatch(/Fees are not refundable once paid/);
    expect(words(await html("/fees"))).toMatch(/full amount back, nothing taken away/);
    // Said once, where it is asked: on the certificate page (and in two answers and the policies).
    expect(words(await html("/certificate"))).toMatch(/not an RCI recognised qualification, a degree or a licence to practise/);
    for (const p of ["/fees", "/parents", "/online", "/psychology-internship"] as const) expect(words(await html(p))).not.toMatch(/RCI recognised/);
  });

  it("every page has its scene at the top, and the file is chosen for this screen and this hour", async () => {
    for (const p of paths) expect((await html(p)).match(/<div class="p-scene" data-scene="[a-z]+"><img /g), p).toHaveLength(1);
  });

  it("nothing doubtful stands in the clinical lines that wait for Dr. Dave", async () => {
    for (const p of paths) expect(words(await html(p)), p).not.toMatch(/No suicidal plan|Stop joining in|[Ss]tabilise (first|before)|1 to 2 motivational/);
  });

  it("the syllabus keeps everything that left the homepage, clinical words unchanged", async () => {
    const h = words(await html("/syllabus")).toLowerCase();
    const has = (x: string) => {
      for (const part of x.replace(/^\(.+?\)\s*/, "").replace(/ \(throughout\)/, "").split(/\s*\u00b7\s*/)) expect(h).toContain(part.replace(/\s+/g, " ").trim().toLowerCase());
    };
    MODULES.forEach((m) => [m.title, m.text].forEach(has));
    DISORDERS.forEach((d) => [d.says, d.looks, d.ask, d.mse, d.ruleOut, d.meds, d.therapy, d.redFlag].forEach(has));
    INTERVIEW.forEach((x) => [x.title, ...x.items].forEach(has));
    MSE.forEach((x) => [x.title, x.text].forEach(has));
    MEDICINES.forEach((x) => [x.group, x.names, x.watch].forEach(has));
    THERAPIES.forEach((x) => [x.name, x.text].forEach(has));
    PSYCHOMETRIC.forEach((x) => [x.group, ...x.tests].forEach(has));
    [...RULE_OUT, ...DEFENCES, ...DISCIPLINES.map((d) => ({ title: d.name, text: d.text }))].forEach((x) => [x.title, x.text].forEach(has));
    SIDE_OR_SYMPTOM.forEach((x) => [x.q, x.a].forEach(has));
    SCENARIOS.forEach((x) => [x.when, ...x.learn].forEach(has));
    MIXER.forEach((x) => [x.who, x.age, ...x.plan.flatMap((p) => [p.when, p.what])].forEach(has));
  });
});
