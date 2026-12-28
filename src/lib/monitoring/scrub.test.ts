import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { scrubReport, scrubText } from "./scrub";

describe("video permissions in error reports", () => {
  it("hides the permission and keeps the rest", () => {
    expect(scrubText("https://x.in/api/media/stream/l1/a.ts?st=a.bcd.ef&n=1")).toBe("https://x.in/api/media/stream/l1/a.ts?st=hidden&n=hidden");
    expect(scrubText("st=a.bcd.ef")).toBe("st=hidden");
    expect(scrubText("/login?next=%2Fa%3Fst%3Dabc")).toBe("/login?next=hidden");
    expect(scrubText("/list?test=1&first=2")).toBe("/list?test=hidden&first=hidden");
  });

  it("everywhere in a report, also one that points at itself", () => {
    const event: Record<string, unknown> = { request: { url: "/s?st=abc", query_string: "st=abc" }, spans: [{ description: "GET /s?st=abc", data: { "http.query": "?st=abc" } }] };
    event.self = event;
    expect(scrubReport(event)).toBe(event);
    delete event.self;
    expect(JSON.stringify(event)).not.toContain("abc");
  });
});

describe("every other value in an address", () => {
  it("is hidden whatever its name, and the page and names stay", () => {
    expect(scrubText("https://s.test/setup?t=secret")).toBe("https://s.test/setup?t=hidden");
    expect(scrubText("GET /login?setup=done&email=o'secret%40b.c failed")).toBe("GET /login?setup=hidden&email=hidden failed");
    expect(scrubText("https://s.test/#access_token=secret&x=secret")).toBe("https://s.test/#access_token=hidden&x=hidden");
    expect(scrubText("/go/%2Fsetup%3Ft%3Dsecret%26email%3Dsecret")).not.toContain("secret");
  });

  it("ordinary text is left alone", () => {
    for (const text of ["Cannot read properties of null (reading 'x')", "Is it on? Yes, n = 3", "/courses/abc", "a=1"]) expect(scrubText(text)).toBe(text);
  });

  it("in every place a report keeps one", () => {
    const event = {
      message: "failed at /setup?t=secret",
      transaction: "/setup",
      request: {
        url: "https://s.test/setup?t=secret&email=secret",
        query_string: "t=secret&secret" as unknown,
        headers: { Referer: "https://s.test/login?email=secret", "x-search": "?secret", "next-router-state-tree": "%5B%22__PAGE__%3F%7B%5C%22t%5C%22%3A%5C%22secret%5C%22%7D%22%5D" },
      },
      breadcrumbs: [{ category: "navigation", data: { from: "/setup?t=secret", to: "/login?setup=done&email=secret" } }],
      spans: [{ description: "GET /setup?t=secret", data: { "http.query": "?t=secret", "url.query": "t=secret", "url.full": "https://s.test/setup?t=secret", "http.fragment": "#secret", "http.request.header.next_router_state_tree": ["secret"] } }],
    };
    const out = scrubReport(event);
    expect(JSON.stringify(out)).not.toContain("secret");
    expect(out.transaction).toBe("/setup");
    expect(out.request.query_string).toBe("t=hidden&hidden");
    expect(scrubReport({ request: { query_string: [["t", "secret"]] } }).request.query_string).toEqual([["t", "hidden"]]);
    expect(scrubReport({ request: { query_string: { t: "secret" } } }).request.query_string).toEqual({ t: "hidden" });
  });

  it("web, server and edge reports all go through it", () => {
    for (const file of ["src/lib/monitoring/sentry-client.ts", "src/instrumentation.ts", "sentry.server.config.ts", "sentry.edge.config.ts"]) {
      const code = readFileSync(file, "utf8");
      expect(code, file).toMatch(/beforeSendTransaction: \(event\) => scrubReport\(event\)/);
      expect(code.match(/scrubReport\(event\)/g)?.length, file).toBe(2);
    }
  });
});
