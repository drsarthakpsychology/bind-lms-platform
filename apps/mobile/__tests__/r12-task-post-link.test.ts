/**
 * The app's copy of the post link reader (src/lecture/post-link.ts) runs the
 * website's own table of links (src/lib/course/post-link.cases.ts), row for
 * row, and then gives the same answer as the website's rule (imported
 * directly) on every row. The website's test also fails when the two files
 * stop being word-for-word copies (docs/course/LINK_CHECKING.md).
 * Word counts are checked against the website's rule the same way.
 */
import { checkPostLink, LINK_MESSAGES as M, looksLikeOnlyLink, parseLink, readPostLink } from "@/lecture/post-link";
import { countWords, wordProblem } from "@/lecture/words";

// The website's own rules and table, loaded at run time (not type checked here: they follow the website's settings).
type Limits = { minWords?: number | null; maxWords?: number | null };
type Kind = "linkedin" | "link";
type LinkCase = { label: string; raw: unknown; verdict: string; url?: string; key?: string; handle?: string | null; message?: string; why?: string; before?: boolean };
const web = jest.requireActual<{ checkPostLink: (raw: unknown, kind: Kind) => unknown; readPostLink: (raw: unknown, kind: Kind) => unknown; LINK_MESSAGES: Record<string, string> }>("../../../src/lib/course/post-link");
const table = jest.requireActual<{ CASE_ID: string; LINKEDIN_CASES: LinkCase[]; PASTED_CASES: LinkCase[]; ANY_LINK_CASES: LinkCase[]; PARSE_CASES: string[] }>("../../../src/lib/course/post-link.cases");
const webWords = jest.requireActual<{ countWords: (t: string) => number; wordProblem: (t: string, l: Limits) => string | null }>("../../../src/lib/course/words");

const ID = table.CASE_ID;
const messages = M as Record<string, string>;

function expectCase(c: LinkCase, kind: Kind) {
  const r = readPostLink(c.raw, kind);
  expect(r.verdict).toBe(c.verdict);
  if (c.why) expect(r.why).toBe(c.why);
  const checked = checkPostLink(c.raw, kind);
  if (c.verdict === "post" || c.verdict === "cannot_tell") {
    expect(checked.ok).toBe(true);
    if (!checked.ok) return;
    expect(checked.checked).toBe(c.verdict === "post");
    if (c.url) expect(checked.url).toBe(c.url);
    if (c.key) expect(checked.key).toBe(c.key);
    if (c.handle !== undefined) expect(checked.handle).toBe(c.handle);
    if (kind === "linkedin") expect(/^https:\/\/([a-z]+\.linkedin\.com|lnkd\.in)\//.test(checked.url)).toBe(true);
    return;
  }
  expect(checked).toEqual({ ok: false, message: messages[c.message ?? ""] });
}

describe("readPostLink: linkedin", () => {
  it.each(table.LINKEDIN_CASES.map((c) => [c.label, c] as const))("%s", (_label, c) => expectCase(c, "linkedin"));

  it("the table is the website's full table", () => {
    expect(table.LINKEDIN_CASES.length + table.PASTED_CASES.length).toBeGreaterThanOrEqual(120);
  });

  it("the same post pasted many ways gives one key", () => {
    const keys = [
      `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd?utm_source=share`,
      `https://www.linkedin.com/feed/update/urn:li:activity:${ID}/`,
      `https://www.linkedin.com/embed/feed/update/urn:li:activity:${ID}`,
      `https://www.linkedin.com/comm/feed/update/urn:li:activity:${ID}?midToken=x`,
      `https://m.linkedin.com/posts/asha-rao_activity-${ID}-AbCd`,
    ].map((u) => {
      const r = checkPostLink(u, "linkedin");
      return r.ok ? r.key : null;
    });
    expect(new Set(keys)).toEqual(new Set([`li:${ID}`]));
  });
});

describe("readPostLink: what students paste", () => {
  it.each(table.PASTED_CASES.map((c) => [c.label, c] as const))("%s", (_label, c) => expectCase(c, "linkedin"));

  it("every valid link the old rule refused passes on the phone, so the student is never stopped before sending", () => {
    const before = [...table.LINKEDIN_CASES, ...table.PASTED_CASES].filter((c) => c.before);
    expect(before.length).toBeGreaterThanOrEqual(30);
    for (const c of before) expect([c.label, checkPostLink(c.raw, "linkedin").ok]).toEqual([c.label, true]);
  });

  it("a short link passes here (the server follows it)", () => {
    expect(checkPostLink("https://lnkd.in/dAbC123", "linkedin")).toMatchObject({ ok: true, url: "https://lnkd.in/dAbC123", checked: false });
  });
});

describe("readPostLink: any public link", () => {
  it.each(table.ANY_LINK_CASES.map((c) => [c.label, c] as const))("%s", (_label, c) => {
    expectCase(c, "link");
    const r = checkPostLink(c.raw, "link");
    if (r.ok) expect(r).toMatchObject({ handle: null, checked: true });
  });
});

describe("looksLikeOnlyLink", () => {
  it("tells a pasted link from written words", () => {
    expect(looksLikeOnlyLink("https://example.org/a")).toBe(true);
    expect(looksLikeOnlyLink("  example.org/a  ")).toBe(true);
    expect(looksLikeOnlyLink("I learned a lot. See example.org/a")).toBe(false);
    expect(looksLikeOnlyLink("plain words only")).toBe(false);
  });
});

describe("the app copy matches the website rule", () => {
  const all = [...table.LINKEDIN_CASES, ...table.PASTED_CASES, ...table.ANY_LINK_CASES].map((c) => c.raw).concat(table.PARSE_CASES);
  it.each(all.map((raw) => [String(raw).slice(0, 80), raw] as const))("%s", (_l, raw) => {
    for (const kind of ["linkedin", "link"] as const) {
      expect(readPostLink(raw, kind)).toEqual(web.readPostLink(raw, kind));
      expect(checkPostLink(raw, kind)).toEqual(web.checkPostLink(raw, kind));
    }
  });

  it("has the same messages", () => {
    expect(M).toEqual(web.LINK_MESSAGES);
  });

  it("refuses what a browser refuses", () => {
    expect(parseLink("https:///a")).toBeNull();
    expect(parseLink("https://exa mple.org/a")).toBeNull();
    expect(parseLink("https://example.org:99999/a")).toBeNull();
    expect(parseLink("https://[::1/a")).toBeNull();
  });

  it("counts words the same way", () => {
    const texts = ["", "One two three.", "  it's a well-known fact  ", "नमस्ते दुनिया, कैसे हो", "3 cats, 4 dogs", "a\nb\tc", "don’t stop"];
    for (const t of texts) expect(countWords(t)).toBe(webWords.countWords(t));
    for (const limits of [{ minWords: 3 }, { maxWords: 2 }, { minWords: 1, maxWords: 50 }, {}]) for (const t of texts) expect(wordProblem(t, limits)).toBe(webWords.wordProblem(t, limits));
  });
});
