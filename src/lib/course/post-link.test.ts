import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { checkPostLink, LINK_MESSAGES as M, linkedInHostClass, looksLikeOnlyLink, parseLink, readPostLink } from "./post-link";
import { ANY_LINK_CASES, CASE_ID as ID, LINKEDIN_CASES, PARSE_CASES, PASTED_CASES, type LinkCase } from "./post-link.cases";

const messages = M as Record<string, string>;

function expectCase(c: LinkCase, kind: "linkedin" | "link") {
  const r = readPostLink(c.raw, kind);
  expect(r.verdict, `${c.label}: ${r.why}`).toBe(c.verdict);
  if (c.why) expect(r.why).toBe(c.why);
  const checked = checkPostLink(c.raw, kind);
  if (c.verdict === "post" || c.verdict === "cannot_tell") {
    expect(r.message).toBeNull();
    expect(checked.ok).toBe(true);
    if (!checked.ok) return;
    expect(checked.checked).toBe(c.verdict === "post");
    expect(checked.url).toBe(r.url);
    expect(checked.url.startsWith("https://")).toBe(true);
    expect(checked.url.length).toBeLessThanOrEqual(600);
    if (c.url) expect(checked.url).toBe(c.url);
    if (c.key) expect(checked.key).toBe(c.key);
    if (c.handle !== undefined) expect(checked.handle).toBe(c.handle);
    if (kind === "linkedin") expect(/^https:\/\/([a-z]+\.linkedin\.com|lnkd\.in)\//.test(checked.url)).toBe(true);
    // Tracking never reaches a stored LinkedIn post link.
    if (kind === "linkedin" && c.verdict === "post") expect(checked.url).not.toMatch(/[?#]/);
    // The clean link reads the same way again (the review screens read the stored link with this same rule).
    const again = checkPostLink(checked.url, kind);
    expect(again).toMatchObject({ ok: true, url: checked.url, key: checked.key, checked: checked.checked });
    return;
  }
  expect(c.message, `${c.label} needs a message`).toBeTruthy();
  expect(checked).toEqual({ ok: false, message: messages[c.message ?? ""] });
  expect(r.url).toBeNull();
}

describe("the table", () => {
  it("is big enough to mean something", () => {
    expect(LINKEDIN_CASES.length + PASTED_CASES.length).toBeGreaterThanOrEqual(120);
    expect(LINKEDIN_CASES.filter((c) => c.verdict === "post").length).toBeGreaterThanOrEqual(60);
    expect([...LINKEDIN_CASES, ...PASTED_CASES].filter((c) => c.before).length).toBeGreaterThanOrEqual(30);
    const labels = [...LINKEDIN_CASES, ...PASTED_CASES].map((c) => c.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe("readPostLink: linkedin", () => {
  it.each(LINKEDIN_CASES.map((c) => [c.label, c] as const))("%s", (_label, c) => expectCase(c, "linkedin"));
});

describe("readPostLink: what students paste", () => {
  it.each(PASTED_CASES.map((c) => [c.label, c] as const))("%s", (_label, c) => expectCase(c, "linkedin"));

  it("keeps the link as it was pasted, next to the clean one", () => {
    const pasted = `https://in.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd?utm_source=share&rcm=ACoAAB`;
    const r = checkPostLink(`Here: ${pasted}.`, "linkedin");
    expect(r).toMatchObject({ ok: true, original: pasted, url: `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd` });
  });
});

describe("every valid link the old rule refused is accepted now", () => {
  const before = [...LINKEDIN_CASES, ...PASTED_CASES].filter((c) => c.before);
  it.each(before.map((c) => [c.label, c] as const))("%s", (_label, c) => {
    expect(checkPostLink(c.raw, "linkedin").ok).toBe(true);
  });
});

describe("one post, one key", () => {
  it("the same post pasted many ways gives one key", () => {
    const keys = [
      `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd?utm_source=share`,
      `https://www.linkedin.com/feed/update/urn:li:activity:${ID}/`,
      `https://www.linkedin.com/embed/feed/update/urn:li:activity:${ID}`,
      `https://www.linkedin.com/comm/feed/update/urn:li:activity:${ID}?midToken=x`,
      `https://www.linkedin.com/feed/?highlightedUpdateUrns=urn%3Ali%3Aactivity%3A${ID}`,
      `https://m.linkedin.com/posts/asha-rao_activity-${ID}-AbCd`,
      `linkedin.com/feed/update/urn:li:activity:${ID}?commentUrn=urn%3Ali%3Acomment%3A%28activity%3A${ID}%2C1%29`,
    ].map((u) => {
      const r = checkPostLink(u, "linkedin");
      return r.ok ? r.key : null;
    });
    expect(new Set(keys)).toEqual(new Set([`li:${ID}`]));
  });

  it("the post in the address wins over a post named in a comment", () => {
    const r = checkPostLink(`https://www.linkedin.com/feed/update/urn:li:activity:${ID}?commentUrn=urn%3Ali%3Acomment%3A%28activity%3A7000000000000000001%2C1%29`, "linkedin");
    expect(r).toMatchObject({ ok: true, key: `li:${ID}` });
  });
});

describe("every refusal says what to do", () => {
  it("each sentence is plain, has no dashes, and tells the student what to paste or copy", () => {
    for (const [name, text] of Object.entries(M)) {
      expect(text, name).not.toMatch(/[\u2013\u2014]/);
      expect(text, name).toMatch(/\b(Paste|Copy|copy|paste)\b/);
      expect(text, name).not.toMatch(/try again/i);
    }
  });
});

describe("hosts", () => {
  it("knows which hosts carry posts", () => {
    for (const h of ["linkedin.com", "www.linkedin.com", "WWW.LINKEDIN.COM", "m.linkedin.com", "mobile.linkedin.com", "touch.www.linkedin.com", "in.linkedin.com", "uk.linkedin.com", "www.linkedin.com."]) expect(linkedInHostClass(h), h).toBe("post_host");
    for (const h of ["lnkd.in", "www.lnkd.in"]) expect(linkedInHostClass(h), h).toBe("short");
    for (const h of ["business.linkedin.com", "learning.linkedin.com", "news.linkedin.com"]) expect(linkedInHostClass(h), h).toBe("linkedin_other");
    for (const h of ["linkedin.com.example.co", "evil-linkedin.com", "notlinkedin.com", "linkedin.co", "lnkd.in.example.org", "xlnkd.in", "example.org", "127.0.0.1", "localhost"]) expect(linkedInHostClass(h), h).toBe("other");
  });
});

describe("readPostLink: any public link", () => {
  it.each(ANY_LINK_CASES.map((c) => [c.label, c] as const))("%s", (_label, c) => {
    expectCase(c, "link");
    const r = checkPostLink(c.raw, "link");
    if (r.ok) expect(r).toMatchObject({ handle: null, checked: true });
  });
});

describe("parseLink reads an address the way a browser does", () => {
  it.each(PARSE_CASES.map((u) => [u] as const))("%s", (link) => {
    const mine = parseLink(link);
    const real = new URL(link);
    expect(mine).toEqual({ protocol: real.protocol, username: real.username, password: real.password, hostname: real.hostname, port: real.port, pathname: real.pathname, search: real.search });
  });

  it("refuses what a browser refuses", () => {
    for (const bad of ["https://exa mple.org/a", "https://example.org:99999/a", "https://[::1/a"]) {
      expect(parseLink(bad), bad).toBeNull();
      expect(() => new URL(bad), bad).toThrow();
    }
    // Stricter than a browser on purpose: a link with no host is no link.
    expect(parseLink("https:///a")).toBeNull();
  });

  it("gives the same host as a browser for every link in the table", () => {
    for (const c of [...LINKEDIN_CASES, ...PASTED_CASES, ...ANY_LINK_CASES]) {
      const original = readPostLink(c.raw, "linkedin").original;
      if (!original) continue;
      expect(parseLink(original)?.hostname, c.label).toBe(new URL(original).hostname);
    }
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

describe("the app's copy", () => {
  const MARK = "// ---- shared rules: keep identical in both copies ----";
  const shared = (path: string) => {
    const text = readFileSync(join(process.cwd(), path), "utf8");
    expect(text.split(MARK).length, `${path} has the marker line once`).toBe(2);
    return text.slice(text.indexOf(MARK));
  };

  it("has the same rules, word for word (copy everything below the marker line from the website's file)", () => {
    expect(shared("apps/mobile/src/lecture/post-link.ts")).toBe(shared("src/lib/course/post-link.ts"));
  });

  it("the rules import nothing, so they run on a phone and in a browser", () => {
    expect(shared("src/lib/course/post-link.ts")).not.toMatch(/\bimport\b|\brequire\(|new URL\(|URLSearchParams/);
  });
});
