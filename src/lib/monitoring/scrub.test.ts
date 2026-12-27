import { describe, expect, it } from "vitest";
import { scrubReport, scrubText } from "./scrub";

describe("video permissions in error reports", () => {
  it("hides the permission and keeps the rest", () => {
    expect(scrubText("https://x.in/api/media/stream/l1/a.ts?st=a.bcd.ef&n=1")).toBe("https://x.in/api/media/stream/l1/a.ts?st=hidden&n=1");
    expect(scrubText("st=a.bcd.ef")).toBe("st=hidden");
    expect(scrubText("/login?next=%2Fa%3Fst%3Dabc")).toBe("/login?next=%2Fa%3Fst%3Dhidden");
    expect(scrubText("/list?test=1&first=2")).toBe("/list?test=1&first=2");
  });

  it("everywhere in a report, also one that points at itself", () => {
    const event: Record<string, unknown> = { request: { url: "/s?st=abc", query_string: "st=abc" }, spans: [{ description: "GET /s?st=abc", data: { "http.query": "?st=abc" } }] };
    event.self = event;
    expect(scrubReport(event)).toBe(event);
    delete event.self;
    expect(JSON.stringify(event)).not.toContain("abc");
  });
});
