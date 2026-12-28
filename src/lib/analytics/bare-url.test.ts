import { describe, expect, it } from "vitest";
import { bareEvent, bareText } from "./bare-url";

describe("addresses for the statistics services", () => {
  it("keeps the page and drops what follows ? or #", () => {
    expect(bareText("https://site.test/setup?t=abc&x=1#top")).toBe("https://site.test/setup");
    expect(bareText("/login?email=a%40b.c")).toBe("/login");
    expect(bareText("https://site.test/#t=abc")).toBe("https://site.test/");
    expect(bareText("?t=abc")).toBe("");
  });

  it("cleans an address inside a longer text, and leaves other text alone", () => {
    expect(bareText("came from https://site.test/setup?t=abc today")).toBe("came from https://site.test/setup today");
    expect(bareText("Ready? Yes #1")).toBe("Ready? Yes #1");
    expect(bareText("$direct")).toBe("$direct");
  });

  it("cleans every depth and leaves out values copied from a query", () => {
    const sent = bareEvent({
      event: "$pageview",
      properties: { token: "key", $current_url: "https://s.test/setup?t=abc", $referrer: "https://s.test/login?email=x", utm_source: "abc", $session_entry_url: "https://s.test/setup?t=abc", $session_entry_gclid: "abc", search: "t=abc", ph_keyword: "abc", n: 3 },
      $set_once: { $initial_current_url: "https://s.test/setup?t=abc", $initial_utm_term: "abc", list: ["/a?t=abc"] },
    });
    expect(JSON.stringify(sent)).not.toMatch(/abc|email|\?/);
    expect(sent).toMatchObject({ event: "$pageview", properties: { token: "key", $current_url: "https://s.test/setup", n: 3 } });
  });

  it("sends nothing when an event cannot be cleaned", () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(bareEvent(loop)).toBeNull();
    expect(bareEvent(null)).toBeNull();
  });
});
