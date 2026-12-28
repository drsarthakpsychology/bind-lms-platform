import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { DEFENCES, DISCIPLINES, DISORDERS, INTERVIEW, MEDICINES, MIXER, MODULES, MSE, PSYCHOMETRIC, RULE_OUT, SCENARIOS, SIDE_OR_SYMPTOM, THERAPIES } from "@/components/home/content";
import { CASE_PAPER_AGREED } from "@/components/front/case-paper";
import { LEARN } from "@/components/front/groups";
import { slugOf } from "@/components/front/slug";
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

  it("every page shows the way on, address, phone, email and help line, and marks questions for search engines only on /questions", async () => {
    for (const p of paths) {
      const h = await html(p);
      for (const x of ['id="menu"', "data-menu", 'aria-label="Go on"', 'data-find=""', "kavya@vibhapsychology.com", "tel:+917877049920", "Mahakant Complex"]) expect(h, `${p} ${x}`).toContain(x);
      expect(h.includes("FAQPage"), p).toBe(p === "/questions");
    }
  });

  it("no heading level is left out, and every page has its own title and description", async () => {
    const seen = new Set<string>();
    for (const p of paths) {
      const h = (await html(p)).replace(/<dialog[\s\S]*?<\/dialog>/g, "");
      let last = 0;
      for (const [, n] of h.matchAll(/<h([1-6])/g)) {
        expect(Number(n) - last, `${p}: h${last} then h${n}`).toBeLessThanOrEqual(1);
        last = Number(n);
      }
      for (const x of [h.match(/<title>(.*?)<\/title>/)![1]!, h.match(/name="description" content="(.*?)"/)![1]!]) {
        expect(seen.has(x), x).toBe(false);
        seen.add(x);
      }
    }
  });

  it("parents read the phone, the address, the refund rule, safety, who leads and consent without a tap", async () => {
    const h = (await html("/parents")).replace(/<(dialog|details|footer)[\s\S]*?<\/\1>/g, "");
    for (const x of ["+91 78770 49920", "Mahakant Complex", "not refundable once paid", "never alone with a patient", "Dr. Sarthak Dave, MBBS, MD (Psychiatry)", "You must agree before your child joins"]) expect(words(h).replace(/\u00a0/g, " "), x).toContain(x);
  });

  it("the old address of the request form has the short form: name, phone, how; and accepts no terms", async () => {
    const h = await html("/waitlist");
    expect([...h.matchAll(/<input[^>]* name="([\w-]+)"/g)].map((m) => m[1])).toEqual(["name", "phone", "leave-empty", "how", "how"]);
    expect(h).toContain('action="/api/front/call" method="post"');
    expect(words(h)).not.toMatch(/refund/i);
  });

  it("every teacher stands on the doctors page once: with a named picture, or in the list of names", async () => {
    vi.stubEnv("FRONT_PHOTOS", "/front/photos");
    const h = await html("/doctors");
    vi.unstubAllEnvs();
    expect(h.match(/<ul class="p-names">[\s\S]*?<\/ul>/)![0]).not.toContain("<img");
    const faces = h.match(/<ul class="p-faces">[\s\S]*?<\/ul>/)![0];
    for (const li of faces.match(/<li>[\s\S]*?<\/li>/g)!) expect(li.match(/alt="([^"]+)"/)![1]).toBe(li.match(/<h3>([^<]+)<\/h3>/)![1]!.replace(/\u00a0/g, " "));
    expect(h.match(/<ul class="p-(?:faces|names)">[\s\S]*?<\/ul>/g)!.join("").match(/<h3>/g)).toHaveLength(8);
  });

  it("the free page sells nothing and shows the help line first", async () => {
    const h = words(await html("/free"));
    expect(h.indexOf("14416")).toBeLessThan(h.indexOf("Self-checks The"));
    expect(h).not.toMatch(/seats? left/);
    expect(await html("/free")).not.toContain("btn-lime\" data-chat");
  });

  it("a seat number nobody confirmed for 14 days, or a big one, is on no page", async () => {
    const few = { seats: { n: 12, confirmed: "2026-12-27", line: "" } };
    expect(await html("/fees", NOW, few)).toContain("<b>12 seats left</b>, confirmed 27 December");
    for (const p of paths) {
      expect(words(await html(p, NOW + 15 * 86_400_000, few))).not.toMatch(/seats left/);
      // A big number is not shown at all.
      expect(words(await html(p))).not.toMatch(/seats left/);
    }
    expect(words(await html("/fees", NOW, { seats: { n: 0, confirmed: "2026-12-27", line: "" } }))).toContain("Batch 3 is full. Ask for the next one.");
  });

  it("says the hard things where people decide", async () => {
    expect(words(await html("/fees"))).toMatch(/Fees are not refundable once paid/);
    expect(words(await html("/fees"))).toMatch(/full amount back, nothing taken away/);
    expect(words(await html("/questions"))).toMatch(/No\. It is skills training by a private provider, not an RCI recognised qualification, a degree or a licence to practise/);
  });

  // Kavya, 28 December 2026: what the training is not stands on /questions and in the policies only. So nothing else may hint at the opposite either.
  it("the selling pages neither say what the training is not, nor hint at a recognition or a licence", async () => {
    // /certificate has one question about it, which leads to the honest answer.
    for (const p of paths.filter((x) => x !== "/questions" && x !== "/free")) {
      const h = (await html(p)).replaceAll('<a href="/questions#q-rci">Is it recognised by RCI?</a>', "");
      expect(words(h) + h.match(/name="description" content="(.*?)"/)![1]!, p).not.toMatch(/\bRCI\b|recognised|accredited|licen[cs]e|government|not a degree|do not meet patients/i);
    }
    expect(await html("/certificate")).toContain('href="/questions#q-rci"');
    expect(await html("/questions")).toContain('id="q-rci"');
  });

  it("the syllabus shows the groups first, and every link of a group leads to its place in the folded modules", async () => {
    const h = await html("/syllabus");
    expect(h.indexOf('id="clinical-psychology"')).toBeLessThan(h.indexOf('id="modules"'));
    const inside = h.slice(h.indexOf('<details id="modules"'), h.indexOf('id="what-do-you-do-when"'));
    for (const id of [...MODULES.map((m) => `module-${Number(m.n)}`), ...[...DISORDERS.map((d) => d.name), ...MEDICINES.map((m) => m.group)].map(slugOf)]) {
      expect(inside, id).toContain(`<details id="${id}"`);
      expect(h, id).toContain(`href="#${id}"`);
    }
    const said = LEARN.flatMap((g) => g.subs);
    for (const t of THERAPIES) expect(said.some((x) => `${x.name} ${x.text}`.toLowerCase().includes(t.name.toLowerCase())), t.name).toBe(true);
  });

  it("no picture stands twice on a page, and the two that were taken out are nowhere", async () => {
    vi.stubEnv("FRONT_PHOTOS", "/front/photos");
    for (const p of paths) {
      const all = [...(await html(p)).matchAll(/<img[^>]* src="\/front\/photos\/([\w-]+)-s\.webp"/g)].map((m) => m[1]);
      expect(new Set(all).size, p).toBe(all.length);
      expect(all, p).not.toEqual(expect.arrayContaining(["410"]));
      expect(all, p).not.toEqual(expect.arrayContaining(["510"]));
    }
    vi.unstubAllEnvs();
  });

  it("carries the page's own WhatsApp message in its buttons", async () => {
    for (const [p, says] of [["/parents", "I am a parent"], ["/colleges", "Number of students"], ["/fees", "my exact fee"], ["/doctors", "a seat in Batch 3"]] as const)
      expect(decodeURIComponent((await html(p)).match(/class="btn btn-lime [^"]*" data-chat=""[^>]*href="([^"]+)"/)![1]!), p).toContain(says);
  });
  it("the refund rule stands directly under the fee form", async () => {
    expect(await html("/fees")).toMatch(/<\/form><p class="p-refund"><b>Fees are not refundable once paid\.<\/b>/);
  });
  it("the red pen waits for the doctor, and the page is whole without it", async () => {
    expect(CASE_PAPER_AGREED).toBe(false);
    expect(await html("/psychology-internship")).not.toMatch(/<del>|x-paper"|x-try"/);
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("FRONT_CASE", "show");
    expect(await html("/psychology-internship")).toMatch(/<del>/);
    // Nowhere else is anything crossed out.
    for (const p of paths) if (p !== "/psychology-internship") expect(await html(p), p).not.toContain("<del>");
    vi.unstubAllEnvs();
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
