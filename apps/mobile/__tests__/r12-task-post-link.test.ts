/**
 * The app's copy of the post link check (src/lecture/post-link.ts) runs the
 * website's test table, case for case (copied from
 * src/lib/course/post-link.test.ts), and then gives the same answers as the
 * website's own rule (imported directly) on every case and a few more.
 * Word counts are checked against the website's rule the same way.
 */
import { checkPostLink, LINK_MESSAGES as M, looksLikeOnlyLink, parseLink } from "@/lecture/post-link";
import { countWords, wordProblem } from "@/lecture/words";

// The website's own rules, loaded at run time (not type checked here: they follow the website's settings).
type Limits = { minWords?: number | null; maxWords?: number | null };
const web = jest.requireActual<{ checkPostLink: (raw: unknown, kind: "linkedin" | "link") => unknown; LINK_MESSAGES: Record<string, string> }>("../../../src/lib/course/post-link");
const webWords = jest.requireActual<{ countWords: (t: string) => number; wordProblem: (t: string, l: Limits) => string | null }>("../../../src/lib/course/words");

const ID = "7273727372737273727";

type Case = [label: string, raw: unknown, expect: { url?: string; key?: string; handle?: string | null; message?: string }];

const linkedin: Case[] = [
  ["posts link", `https://www.linkedin.com/posts/asha-rao_psychology-learning-activity-${ID}-AbCd`, { url: `https://www.linkedin.com/posts/asha-rao_psychology-learning-activity-${ID}-AbCd`, key: `li:${ID}`, handle: "asha-rao" }],
  ["posts link with share tracking", `https://www.linkedin.com/posts/asha-rao_psychology-activity-${ID}-AbCd?utm_source=share&utm_medium=member_android&rcm=ACoAAB`, { url: `https://www.linkedin.com/posts/asha-rao_psychology-activity-${ID}-AbCd`, key: `li:${ID}`, handle: "asha-rao" }],
  ["ugcPost slug", `https://www.linkedin.com/posts/asha-rao_x-ugcPost-${ID}-Zz`, { key: `li:${ID}`, handle: "asha-rao" }],
  ["share slug", `https://www.linkedin.com/posts/asha-rao_x-share-${ID}-Zz`, { key: `li:${ID}` }],
  ["posts link with no code after the id", `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}`, { key: `li:${ID}` }],
  ["http upgraded", `http://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd` }],
  ["upper case host", `https://WWW.LinkedIn.com/posts/asha-rao_x-activity-${ID}-AbCd`, { key: `li:${ID}` }],
  ["mobile host", `https://m.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { url: `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd` }],
  ["country host", `https://in.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { key: `li:${ID}` }],
  ["bare host", `https://linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { key: `li:${ID}` }],
  ["trailing slash", `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd/`, { url: `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd` }],
  ["fragment dropped", `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd#comments`, { url: `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd` }],
  ["words around the link", `Here is my post: https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd. Thanks!`, { key: `li:${ID}` }],
  ["no scheme", `www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { key: `li:${ID}` }],
  ["feed update activity", `https://www.linkedin.com/feed/update/urn:li:activity:${ID}/`, { url: `https://www.linkedin.com/feed/update/urn:li:activity:${ID}`, key: `li:${ID}`, handle: null }],
  ["feed update encoded colons", `https://www.linkedin.com/feed/update/urn%3Ali%3Aactivity%3A${ID}`, { key: `li:${ID}` }],
  ["feed update share", `https://www.linkedin.com/feed/update/urn:li:share:${ID}`, { key: `li:${ID}` }],
  ["feed update ugcPost", `https://www.linkedin.com/feed/update/urn:li:ugcPost:${ID}?updateEntityUrn=x`, { key: `li:${ID}` }],
  ["embed", `https://www.linkedin.com/embed/feed/update/urn:li:share:${ID}`, { url: `https://www.linkedin.com/feed/update/urn:li:share:${ID}`, key: `li:${ID}` }],
  ["article", "https://www.linkedin.com/pulse/what-i-learned-asha-rao", { url: "https://www.linkedin.com/pulse/what-i-learned-asha-rao", key: "li:pulse:what-i-learned-asha-rao", handle: null }],
  ["short link", "https://lnkd.in/dAbC123", { message: M.shortLink }],
  ["short link no scheme", "lnkd.in/dAbC123", { message: M.shortLink }],
  ["profile", "https://www.linkedin.com/in/asha-rao/", { message: M.notPost }],
  ["recent activity", "https://www.linkedin.com/in/asha-rao/recent-activity/all/", { message: M.notPost }],
  ["company", "https://www.linkedin.com/company/vibha/", { message: M.notPost }],
  ["school", "https://www.linkedin.com/school/some-college/", { message: M.notPost }],
  ["jobs", "https://www.linkedin.com/jobs/view/123", { message: M.notPost }],
  ["learning", "https://www.linkedin.com/learning/course", { message: M.notPost }],
  ["messaging", "https://www.linkedin.com/messaging/thread/1", { message: M.notPost }],
  ["search", "https://www.linkedin.com/search/results/all/?keywords=x", { message: M.notPost }],
  ["bare feed", "https://www.linkedin.com/feed/", { message: M.notPost }],
  ["home", "https://www.linkedin.com/", { message: M.notPost }],
  ["posts with no id", "https://www.linkedin.com/posts/asha-rao_my-post", { message: M.noPostId }],
  ["posts with a short number", "https://www.linkedin.com/posts/asha-rao_x-activity-123-AbCd", { message: M.noPostId }],
  ["feed update junk", "https://www.linkedin.com/feed/update/hello", { message: M.noPostId }],
  ["look-alike suffix host", `https://linkedin.com.example.co/posts/asha-rao_x-activity-${ID}-AbCd`, { message: M.notLinkedIn }],
  ["misspelt host", `https://www.linkedln.com/posts/asha-rao_x-activity-${ID}-AbCd`, { message: M.notLinkedIn }],
  ["wrong top level", `https://www.linkedin.co/posts/asha-rao_x-activity-${ID}-AbCd`, { message: M.notLinkedIn }],
  ["user part trick", `https://linkedin.com@example.com/posts/asha-rao_x-activity-${ID}-AbCd`, { message: M.unsafe }],
  ["port", `https://www.linkedin.com:8443/posts/asha-rao_x-activity-${ID}-AbCd`, { message: M.unsafe }],
  ["other scheme", "javascript:alert(1)", { message: M.notLink }],
  ["ftp", "ftp://www.linkedin.com/posts/x", { message: M.notLink }],
  ["empty", "   ", { message: M.empty }],
  ["not a string", 42, { message: M.empty }],
  ["plain words", "I wrote a post about memory", { message: M.notLink }],
  ["too long", `https://www.linkedin.com/posts/${"a".repeat(700)}`, { message: M.tooLong }],
];

describe("checkPostLink: linkedin", () => {
  it.each(linkedin)("%s", (_label, raw, want) => {
    const r = checkPostLink(raw, "linkedin");
    if (want.message) {
      expect(r).toEqual({ ok: false, message: want.message });
      return;
    }
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    if (want.url) expect(r.url).toBe(want.url);
    if (want.key) expect(r.key).toBe(want.key);
    if (want.handle !== undefined) expect(r.handle).toBe(want.handle);
    expect(r.url.startsWith("https://www.linkedin.com/")).toBe(true);
  });

  it("the same post pasted three ways gives one key", () => {
    const keys = [
      `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd?utm_source=share`,
      `https://www.linkedin.com/feed/update/urn:li:activity:${ID}/`,
      `https://www.linkedin.com/embed/feed/update/urn:li:activity:${ID}`,
    ].map((u) => {
      const r = checkPostLink(u, "linkedin");
      return r.ok ? r.key : null;
    });
    expect(new Set(keys)).toEqual(new Set([`li:${ID}`]));
  });
});

const anyLink: Case[] = [
  ["a blog post keeps its query", "https://medium.com/@asha/what-i-learned-1234?source=x#top", { url: "https://medium.com/@asha/what-i-learned-1234?source=x", key: "medium.com/@asha/what-i-learned-1234?source=x" }],
  ["a video link keeps ?v=", "https://www.youtube.com/watch?v=dQw4w9WgXcQ", { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", key: "youtube.com/watch?v=dqw4w9wgxcq" }],
  ["a long query still meets the cap", `https://example.org/a?q=${"x".repeat(590)}`, { message: M.tooLong }],
  ["www dropped from the key only", "https://www.example.org/Post/1/", { url: "https://www.example.org/Post/1", key: "example.org/post/1" }],
  ["a linkedin post is a link too", `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`, { key: `linkedin.com/posts/asha-rao_x-activity-${ID}-abcd` }],
  ["http upgraded", "http://example.org/a", { url: "https://example.org/a" }],
  ["ip address", "https://192.168.1.10/post", { message: M.notPublicSite }],
  ["ipv6", "https://[::1]/post", { message: M.notPublicSite }],
  ["localhost", "http://localhost:3000/x", { message: M.unsafe }],
  ["localhost no port", "https://localhost/x", { message: M.notPublicSite }],
  ["no dot", "https://intranet/x", { message: M.notPublicSite }],
  ["school site", "https://vibhapsychology.com/courses/1", { message: M.ownSite }],
  ["school subdomain", "https://app.vibhapsychology.com/x", { message: M.ownSite }],
  ["user part", "https://user:pw@example.org/x", { message: M.unsafe }],
  ["not a link", "my post", { message: M.notLink }],
];

describe("checkPostLink: any public link", () => {
  it.each(anyLink)("%s", (_label, raw, want) => {
    const r = checkPostLink(raw, "link");
    if (want.message) {
      expect(r).toEqual({ ok: false, message: want.message });
      return;
    }
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    if (want.url) expect(r.url).toBe(want.url);
    if (want.key) expect(r.key).toBe(want.key);
    expect(r.handle).toBeNull();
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
  const extra: unknown[] = [
    "https://x.com:443/a",
    "http://example.org:80/a",
    "https://example.org:8080/a",
    "https://@example.org/a",
    "https://example.org/a/../b/./c",
    "https://example.org/a\\b",
    "https://www.linkedin.com/posts/%E0%A4%85%E0%A4%B6%E0%A4%BE_x-activity-7273727372737273727-AbCd",
    "https://www.linkedin.com/posts/आशा_x-activity-7273727372737273727-AbCd",
    "https://EXAMPLE.org/Ab?Q=1&r=2#x",
    "https://example.org?",
    "https://example.org",
    "https://example.org/a b",
    "linkedin.com/feed/update/urn:li:activity:7273727372737273727",
    "check https://www.linkedin.com/pulse/my-article-asha (thanks)",
    "https://in.linkedin.com/feed/update/urn:li:ugcpost:7273727372737273727",
  ];
  const all = [...linkedin.map((c) => c[1]), ...anyLink.map((c) => c[1]), ...extra];
  it.each(all.map((raw) => [String(raw).slice(0, 80), raw]))("%s", (_l, raw) => {
    for (const kind of ["linkedin", "link"] as const) expect(checkPostLink(raw, kind)).toEqual(web.checkPostLink(raw, kind));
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
