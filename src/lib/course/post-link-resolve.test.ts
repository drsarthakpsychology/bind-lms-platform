import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { LINK_MESSAGES as M } from "./post-link";
import { isAllowedHost, isPrivateAddress, linkFollowingOn, RESOLVE_POLICY, resolvePostLink, statedAddresses, type ResolveDeps } from "./post-link-resolve";

const ID = "7273727372737273727";
const POST = `https://www.linkedin.com/posts/asha-rao_x-activity-${ID}-AbCd`;
const SHORT = "https://lnkd.in/dAbC123";
const PUBLIC_IP = "13.107.42.14";

type Answer = { status: number; location?: string; body?: string; delayMs?: number; fail?: boolean };

/** A pretend network: each address answers once with what the test gives it. */
function net(answers: Record<string, Answer>, addresses: Record<string, string[]> = {}) {
  const fetched: { url: string; init: RequestInit }[] = [];
  const lookedUp: string[] = [];
  let clock = 0;
  const deps: ResolveDeps = {
    now: () => clock,
    lookup: async (host) => {
      lookedUp.push(host);
      return addresses[host] ?? [PUBLIC_IP];
    },
    fetch: async (url, init) => {
      fetched.push({ url, init });
      const a = answers[url];
      if (!a) throw new Error(`the test has no answer for ${url}`);
      clock += a.delayMs ?? 10;
      if (a.fail) throw new DOMException("The operation timed out.", "TimeoutError");
      const headers = new Headers(a.location ? { location: a.location } : {});
      return new Response(a.status >= 300 && a.status < 400 ? null : (a.body ?? ""), { status: a.status === 999 ? 599 : a.status, headers });
    },
  };
  return { deps, fetched, lookedUp };
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  // Every test below runs with the switch on, except the block that tests the switch.
  vi.stubEnv("LINKEDIN_FOLLOW_LINKS", "true");
  warn?.mockRestore();
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the switch (LINKEDIN_FOLLOW_LINKS)", () => {
  it("is off unless the setting says true, 1 or on", () => {
    for (const v of [undefined, "", "false", "0", "off", "no", "yes please", " "]) expect(linkFollowingOn({ LINKEDIN_FOLLOW_LINKS: v }), String(v)).toBe(false);
    for (const v of ["true", "TRUE", "1", "on", " true "]) expect(linkFollowingOn({ LINKEDIN_FOLLOW_LINKS: v }), v).toBe(true);
    expect(linkFollowingOn({})).toBe(false);
  });

  it("off (the default): nothing is looked up, nothing is fetched, the link is undecided", async () => {
    for (const setting of [undefined, "false", ""]) {
      vi.unstubAllEnvs();
      if (setting !== undefined) vi.stubEnv("LINKEDIN_FOLLOW_LINKS", setting);
      else vi.stubEnv("LINKEDIN_FOLLOW_LINKS", undefined);
      const n = net({ [SHORT]: { status: 301, location: POST } });
      expect(await resolvePostLink(SHORT, n.deps), String(setting)).toEqual({ outcome: "undecided", why: "switched_off" });
      expect(n.fetched).toEqual([]);
      expect(n.lookedUp).toEqual([]);
    }
  });

  it("on: the same link is followed", async () => {
    const n = net({ [SHORT]: { status: 301, location: POST } });
    expect(await resolvePostLink(SHORT, n.deps)).toMatchObject({ outcome: "post", url: POST });
    expect(n.fetched.length).toBe(1);
  });
});

describe("resolvePostLink: finds the post", () => {
  it("a short link that redirects straight to a post", async () => {
    const n = net({ [SHORT]: { status: 301, location: `${POST}?utm_source=share&rcm=x` } });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "post", url: POST, key: `li:${ID}`, handle: "asha-rao" });
    // The post itself is never fetched: its address is enough.
    expect(n.fetched.map((f) => f.url)).toEqual([SHORT]);
  });

  it("a short link that goes through LinkedIn's own redirect first", async () => {
    const slink = "https://www.linkedin.com/slink?code=dAbC123";
    const n = net({ [SHORT]: { status: 302, location: "http://www.linkedin.com/slink?code=dAbC123" }, [slink]: { status: 301, location: `/feed/update/urn:li:activity:${ID}/` } });
    expect(await resolvePostLink(SHORT, n.deps)).toMatchObject({ outcome: "post", url: `https://www.linkedin.com/feed/update/urn:li:activity:${ID}`, key: `li:${ID}` });
    // The http redirect was read as https.
    expect(n.fetched.map((f) => f.url)).toEqual([SHORT, slink]);
  });

  it("a redirect to a sign-in page that names the post", async () => {
    const n = net({ [SHORT]: { status: 302, location: `https://www.linkedin.com/authwall?trk=gf&sessionRedirect=${encodeURIComponent(POST)}` } });
    expect(await resolvePostLink(SHORT, n.deps)).toMatchObject({ outcome: "post", url: POST });
  });

  it("a page that states its own address as a post (canonical link)", async () => {
    const odd = "https://www.linkedin.com/shorts/abc123";
    const n = net({ [odd]: { status: 200, body: `<html><head><title>x</title><link rel="canonical" href="${POST}"></head><body>hello</body></html>` } });
    expect(await resolvePostLink(odd, n.deps)).toMatchObject({ outcome: "post", url: POST, handle: "asha-rao" });
  });

  it("a page that states its own address for sharing (og:url), with encoded marks", async () => {
    const odd = "https://www.linkedin.com/shorts/abc123";
    const n = net({ [odd]: { status: 200, body: `<meta content='https://www.linkedin.com/feed/update/urn:li:activity:${ID}?a=1&amp;b=2' property='og:url'>` } });
    expect(await resolvePostLink(odd, n.deps)).toMatchObject({ outcome: "post", key: `li:${ID}` });
  });
});

describe("resolvePostLink: refuses only for a clear reason", () => {
  it("a redirect that tries to leave LinkedIn is refused, and that site is never fetched", async () => {
    const n = net({ [SHORT]: { status: 301, location: "https://evil.example.org/steal" } });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "refuse", message: M.shortLinkAway, why: "left_linkedin" });
    expect(n.fetched.map((f) => f.url)).toEqual([SHORT]);
    expect(n.lookedUp).toEqual(["lnkd.in"]);
  });

  it("a look-alike host in a redirect counts as leaving", async () => {
    for (const away of ["https://linkedin.com.example.co/posts/x", "https://www.linkedin.com@example.org/posts/x", "//example.org/posts/x"]) {
      const n = net({ [SHORT]: { status: 302, location: away } });
      expect((await resolvePostLink(SHORT, n.deps)).outcome, away).toBe("refuse");
      expect(n.fetched.length, away).toBe(1);
    }
  });

  it("a short link that leads to a profile is not a post", async () => {
    const n = net({ [SHORT]: { status: 301, location: "https://www.linkedin.com/in/asha-rao" } });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "refuse", message: M.shortLinkAway, why: "leads_to_section" });
  });

  it("a short link that leads to another LinkedIn site is not a post", async () => {
    const n = net({ [SHORT]: { status: 301, location: "https://business.linkedin.com/marketing-solutions" } });
    expect(await resolvePostLink(SHORT, n.deps)).toMatchObject({ outcome: "refuse", message: M.shortLinkAway });
    expect(n.fetched.length).toBe(1);
  });

  it("LinkedIn says there is no such page", async () => {
    const n = net({ [SHORT]: { status: 404, body: "Not found" } });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "refuse", message: M.notFound, why: "not_found" });
    const slink = "https://www.linkedin.com/slink?code=dAbC123";
    const n2 = net({ [slink]: { status: 410 } });
    expect(await resolvePostLink(slink, n2.deps)).toMatchObject({ outcome: "refuse", message: M.notFound });
  });

  it("a short link that reaches 'no such page' or a profile after a hop on LinkedIn is still refused", async () => {
    const slink = "https://www.linkedin.com/slink?code=dAbC123";
    const n = net({ [SHORT]: { status: 302, location: slink }, [slink]: { status: 404 } });
    expect(await resolvePostLink(SHORT, n.deps)).toMatchObject({ outcome: "refuse", why: "not_found" });
    const n2 = net({ [SHORT]: { status: 302, location: slink }, [slink]: { status: 302, location: "/in/asha-rao" } });
    expect(await resolvePostLink(SHORT, n2.deps)).toMatchObject({ outcome: "refuse", message: M.shortLinkAway });
  });

  it("an unknown LinkedIn address that leaves LinkedIn is refused with the plain not-a-post sentence", async () => {
    const odd = "https://www.linkedin.com/shorts/abc123";
    const n = net({ [odd]: { status: 302, location: "https://example.org/x" } });
    expect(await resolvePostLink(odd, n.deps)).toEqual({ outcome: "refuse", message: M.notPost, why: "left_linkedin" });
    expect(n.fetched.length).toBe(1);
  });
});

describe("resolvePostLink: a LinkedIn address the reader did not know is never refused for what LinkedIn answers", () => {
  const starts = ["https://www.linkedin.com/shorts/abc123", "https://www.linkedin.com/posts/asha-rao_my-post", "https://www.linkedin.com/feed/update/hello"];

  it("'no such page' (404, 410) keeps the link, not checked", async () => {
    for (const start of starts) {
      for (const status of [404, 410]) {
        const n = net({ [start]: { status } });
        expect(await resolvePostLink(start, n.deps), `${start} ${status}`).toEqual({ outcome: "undecided", why: "not_found" });
      }
    }
  });

  it("a redirect to a profile, a company page or another LinkedIn site keeps the link, not checked", async () => {
    for (const start of starts) {
      for (const [to, why] of [["/in/asha-rao", "leads_to_section"], ["/company/vibha/", "leads_to_section"], ["https://business.linkedin.com/x", "leads_to_other_linkedin_site"]] as const) {
        const n = net({ [start]: { status: 302, location: to } });
        expect(await resolvePostLink(start, n.deps), `${start} to ${to}`).toEqual({ outcome: "undecided", why });
        expect(n.fetched.length).toBe(1);
      }
    }
  });
});

describe("resolvePostLink: LinkedIn being slow or closed never refuses", () => {
  it.each([
    ["status 999 (LinkedIn refusing a server)", { status: 999 }],
    ["status 403", { status: 403 }],
    ["status 429", { status: 429 }],
    ["status 500", { status: 500 }],
    ["status 503", { status: 503 }],
    ["a timeout", { status: 200, fail: true }],
    ["a page that names no post", { status: 200, body: "<html><title>LinkedIn</title></html>" }],
    ["a redirect with no address", { status: 302 }],
  ] as [string, Answer][])("%s", async (_label, answer) => {
    const n = net({ [SHORT]: answer });
    expect((await resolvePostLink(SHORT, n.deps)).outcome).toBe("undecided");
  });

  it("a redirect to the sign-in page, the join page, the feed or the home page says nothing", async () => {
    for (const wall of [
      `https://www.linkedin.com/uas/login?session_redirect=${encodeURIComponent(SHORT)}`,
      "https://www.linkedin.com/authwall?trk=bf",
      "https://www.linkedin.com/signup/cold-join",
      "https://www.linkedin.com/feed/",
      "https://www.linkedin.com/",
      "https://www.linkedin.com/checkpoint/challenge/abc",
    ]) {
      const n = net({ [SHORT]: { status: 302, location: wall } });
      expect(await resolvePostLink(SHORT, n.deps), wall).toEqual({ outcome: "undecided", why: "sign_in_page" });
      expect(n.fetched.length, wall).toBe(1);
    }
  });

  it("a thrown network error", async () => {
    const deps: Partial<ResolveDeps> = { lookup: async () => [PUBLIC_IP], fetch: async () => Promise.reject(new TypeError("fetch failed")) };
    expect(await resolvePostLink(SHORT, deps)).toEqual({ outcome: "undecided", why: "network" });
  });

  it("a name lookup that fails", async () => {
    const deps: Partial<ResolveDeps> = { lookup: async () => Promise.reject(new Error("ENOTFOUND")), fetch: async () => Promise.reject(new Error("must not fetch")) };
    expect(await resolvePostLink(SHORT, deps)).toEqual({ outcome: "undecided", why: "lookup_failed" });
  });
});

describe("resolvePostLink: a sign-in page that carries another link", () => {
  it("follows the carried short link, under the same policy", async () => {
    const other = "https://lnkd.in/zZ9";
    const n = net({ [SHORT]: { status: 302, location: `https://www.linkedin.com/uas/login?session_redirect=${encodeURIComponent(other)}` }, [other]: { status: 301, location: POST } });
    expect(await resolvePostLink(SHORT, n.deps)).toMatchObject({ outcome: "post", url: POST });
    expect(n.fetched.map((f) => f.url)).toEqual([SHORT, other]);
  });
});

describe("resolvePostLink: the safety policy", () => {
  it("never fetches when the host points to an internal address", async () => {
    for (const ip of ["127.0.0.1", "10.0.0.5", "169.254.169.254", "192.168.1.10", "172.16.0.1", "::1", "fd00::1", "::ffff:127.0.0.1", "0.0.0.0"]) {
      const n = net({ [SHORT]: { status: 301, location: POST } }, { "lnkd.in": [PUBLIC_IP, ip] });
      expect(await resolvePostLink(SHORT, n.deps), ip).toEqual({ outcome: "undecided", why: "private_address" });
      expect(n.fetched, ip).toEqual([]);
    }
  });

  it("checks the address again at every hop: a later hop that points inside is not fetched", async () => {
    const odd = "https://www.linkedin.com/shorts/abc123";
    const n = net({ [SHORT]: { status: 302, location: odd } }, { "www.linkedin.com": ["10.1.2.3"] });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "undecided", why: "private_address" });
    expect(n.fetched.map((f) => f.url)).toEqual([SHORT]);
    expect(n.lookedUp).toEqual(["lnkd.in", "www.linkedin.com"]);
  });

  it("a redirect to an internal address written as a number is refused as leaving LinkedIn, and never fetched", async () => {
    for (const inside of ["http://169.254.169.254/latest/meta-data/", "https://127.0.0.1/admin", "https://localhost/x", "https://[::1]/x", "http://10.0.0.1:8080/"]) {
      const n = net({ [SHORT]: { status: 302, location: inside } });
      expect(await resolvePostLink(SHORT, n.deps), inside).toMatchObject({ outcome: "refuse", why: "left_linkedin" });
      expect(n.fetched.length, inside).toBe(1);
    }
  });

  it("never starts on a host outside the list, a port, a user name or a non-web scheme", async () => {
    for (const bad of ["https://example.org/a", "https://www.linkedin.com:8443/x", "https://user@www.linkedin.com/x", "ftp://www.linkedin.com/x", "file:///etc/passwd", "not a link"]) {
      const n = net({});
      expect(await resolvePostLink(bad, n.deps), bad).toEqual({ outcome: "undecided", why: "unsafe_address" });
      expect(n.fetched, bad).toEqual([]);
      expect(n.lookedUp, bad).toEqual([]);
    }
  });

  it("a redirect to an odd scheme is not followed", async () => {
    const n = net({ [SHORT]: { status: 302, location: "javascript:alert(1)" } });
    expect((await resolvePostLink(SHORT, n.deps)).outcome).toBe("undecided");
    expect(n.fetched.length).toBe(1);
  });

  it("stops after 5 hops", async () => {
    const hop = (i: number) => `https://www.linkedin.com/shorts/hop${i}`;
    const answers: Record<string, Answer> = { [SHORT]: { status: 302, location: hop(1) } };
    for (let i = 1; i <= 8; i++) answers[hop(i)] = { status: 302, location: hop(i + 1) };
    const n = net(answers);
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "undecided", why: "too_many_hops" });
    expect(n.fetched.length).toBe(RESOLVE_POLICY.maxHops);
    expect(RESOLVE_POLICY.maxHops).toBe(5);
  });

  it("stops on a loop", async () => {
    const a = "https://www.linkedin.com/shorts/a";
    const n = net({ [SHORT]: { status: 302, location: a }, [a]: { status: 302, location: SHORT } });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "undecided", why: "loop" });
  });

  it("stops when the whole check has taken too long", async () => {
    const a = "https://www.linkedin.com/shorts/a";
    const n = net({ [SHORT]: { status: 302, location: a, delayMs: RESOLVE_POLICY.totalTimeoutMs + 1 }, [a]: { status: 301, location: POST } });
    expect(await resolvePostLink(SHORT, n.deps)).toEqual({ outcome: "undecided", why: "slow" });
    expect(n.fetched.length).toBe(1);
  });

  it("a name lookup that never answers cannot hold the hand-in: the whole check ends within 5 seconds", async () => {
    vi.useFakeTimers();
    try {
      const fetched: string[] = [];
      const done = resolvePostLink(SHORT, { lookup: () => new Promise<string[]>(() => undefined), fetch: async (url) => (fetched.push(url), new Response("")) });
      let outcome: unknown = null;
      void done.then((o) => (outcome = o));
      await vi.advanceTimersByTimeAsync(RESOLVE_POLICY.hopTimeoutMs - 1);
      expect(outcome).toBeNull();
      await vi.advanceTimersByTimeAsync(RESOLVE_POLICY.totalTimeoutMs - RESOLVE_POLICY.hopTimeoutMs + 1);
      expect(outcome).toEqual({ outcome: "undecided", why: "slow" });
      expect(fetched).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("slow lookups on every hop add up to no more than 5 seconds in all", async () => {
    vi.useFakeTimers();
    try {
      const t0 = Date.now();
      const hop = (i: number) => `https://www.linkedin.com/shorts/hop${i}`;
      let n = 0;
      // Each lookup takes 2 seconds; each fetch answers at once with one more redirect.
      const done = resolvePostLink(SHORT, {
        lookup: () => new Promise<string[]>((r) => setTimeout(() => r([PUBLIC_IP]), 2000)),
        fetch: async () => new Response(null, { status: 302, headers: { location: hop(++n) } }),
      });
      let outcome: unknown = null;
      let endedAt = 0;
      void done.then((o) => ((outcome = o), (endedAt = Date.now())));
      await vi.advanceTimersByTimeAsync(20_000);
      expect(outcome).toEqual({ outcome: "undecided", why: "slow" });
      expect(endedAt - t0).toBeLessThanOrEqual(RESOLVE_POLICY.totalTimeoutMs);
      expect(n).toBe(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("a fetch that ignores its time limit cannot hold the hand-in either", async () => {
    vi.useFakeTimers();
    try {
      const t0 = Date.now();
      const done = resolvePostLink(SHORT, { lookup: async () => [PUBLIC_IP], fetch: () => new Promise<Response>(() => undefined) });
      let outcome: unknown = null;
      let endedAt = 0;
      void done.then((o) => ((outcome = o), (endedAt = Date.now())));
      await vi.advanceTimersByTimeAsync(20_000);
      expect(outcome).toEqual({ outcome: "undecided", why: "slow" });
      expect(endedAt - t0).toBeLessThanOrEqual(RESOLVE_POLICY.totalTimeoutMs);
    } finally {
      vi.useRealTimers();
    }
  });

  it("sends no cookies, follows no redirect by itself, and sets a time limit", async () => {
    const n = net({ [SHORT]: { status: 301, location: POST } });
    await resolvePostLink(SHORT, n.deps);
    const init = n.fetched[0].init;
    expect(init).toMatchObject({ method: "GET", redirect: "manual", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
    const names = Object.keys(init.headers as Record<string, string>).map((h) => h.toLowerCase());
    expect(names).not.toContain("cookie");
    expect(names).not.toContain("authorization");
    expect(names).not.toContain("referer");
  });

  it("reads only the first 64 KB of a page", async () => {
    const odd = "https://www.linkedin.com/shorts/abc123";
    const far = `${"x".repeat(RESOLVE_POLICY.maxBytes + 10)}<link rel="canonical" href="${POST}">`;
    const n = net({ [odd]: { status: 200, body: far } });
    expect(await resolvePostLink(odd, n.deps)).toEqual({ outcome: "undecided", why: "page_names_no_post" });
    const near = `${"x".repeat(RESOLVE_POLICY.maxBytes - 400)}<link rel="canonical" href="${POST}">`;
    const n2 = net({ [odd]: { status: 200, body: near } });
    expect((await resolvePostLink(odd, n2.deps)).outcome).toBe("post");
  });

  it("a page's stated address on another site is not believed", async () => {
    const odd = "https://www.linkedin.com/shorts/abc123";
    const n = net({ [odd]: { status: 200, body: `<link rel="canonical" href="https://linkedin.com.example.co/posts/a_x-activity-${ID}-ab">` } });
    expect((await resolvePostLink(odd, n.deps)).outcome).toBe("undecided");
  });
});

describe("the allow-list and the address check", () => {
  it("allows only lnkd.in, linkedin.com and its subdomains", () => {
    for (const h of ["lnkd.in", "www.lnkd.in", "linkedin.com", "www.linkedin.com", "in.linkedin.com", "business.linkedin.com", "WWW.LinkedIn.com"]) expect(isAllowedHost(h), h).toBe(true);
    for (const h of ["example.org", "linkedin.com.example.co", "evil-linkedin.com", "xlinkedin.com", "lnkd.in.example.org", "licdn.com", "localhost", "127.0.0.1", "[::1]", "169.254.169.254", ""]) expect(isAllowedHost(h), h).toBe(false);
  });

  it("knows private, local and reserved addresses", () => {
    for (const ip of ["0.0.0.0", "10.1.2.3", "100.64.0.1", "127.0.0.1", "169.254.169.254", "172.16.0.1", "172.31.255.255", "192.168.0.1", "192.0.2.1", "198.18.0.1", "198.51.100.7", "203.0.113.9", "224.0.0.1", "255.255.255.255", "::", "::1", "fc00::1", "fd12:3456::1", "fe80::1", "ff02::1", "::ffff:10.0.0.1", "::ffff:7f00:1", "64:ff9b::10.0.0.1", "64:ff9b::13.107.42.14", "64:ff9b::d6b:2a0e", "64:FF9B::1", "fec0::1", "feff::1", "2001:db8::1", "999.1.1.1", "not-an-address", ""]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
    for (const ip of ["13.107.42.14", "108.174.10.10", "172.15.0.1", "172.32.0.1", "8.8.8.8", "2620:1ec:21::14", "2a04:4e42::1", "::ffff:13.107.42.14"]) expect(isPrivateAddress(ip), ip).toBe(false);
  });

  it("finds the address a page states for itself, whatever the order of its attributes", () => {
    expect(statedAddresses(`<link href="https://a.example/1" rel="canonical"><meta property="og:url" content="https://a.example/2"><link rel="stylesheet" href="https://a.example/3">`)).toEqual(["https://a.example/1", "https://a.example/2"]);
    expect(statedAddresses("no tags here")).toEqual([]);
  });
});
