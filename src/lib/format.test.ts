import { describe, it, expect } from "vitest";
import { formatDueIST } from "@/lib/course/task-default";
import { closeWords } from "@/components/clinic/round-format";
import { formatDateIST, formatRelativeTime } from "./format";

// Fixed "now" so relative buckets are deterministic.
const NOW = new Date("2026-08-14T12:00:00Z").getTime();

describe("formatRelativeTime", () => {
  it("shows 'just now' under a minute", () => {
    expect(formatRelativeTime("2026-08-14T11:59:40Z", NOW)).toBe("just now");
  });

  it("shows minutes ago under an hour", () => {
    expect(formatRelativeTime("2026-08-14T11:48:00Z", NOW)).toBe("12 minutes ago");
  });

  it("shows hours ago under a day", () => {
    expect(formatRelativeTime("2026-08-14T09:00:00Z", NOW)).toBe("3 hours ago");
  });

  it("shows days ago under a week", () => {
    expect(formatRelativeTime("2026-08-12T12:00:00Z", NOW)).toBe("2 days ago");
  });

  it("shows '12 Aug' for same-year dates older than a week", () => {
    expect(formatRelativeTime("2026-08-01T12:00:00Z", NOW)).toBe("1 Aug");
  });

  it("shows '12 Aug 2025' for prior-year dates", () => {
    expect(formatRelativeTime("2025-08-01T12:00:00Z", NOW)).toBe("1 Aug 2025");
  });

  it("returns empty string for invalid dates", () => {
    expect(formatRelativeTime("not-a-date", NOW)).toBe("");
  });

  it("uses the India day, not the server's UTC day", () => {
    // 20:00 UTC on 1 Aug is 01:30 on 2 Aug in India.
    expect(formatRelativeTime("2026-08-01T20:00:00Z", NOW)).toBe("2 Aug");
  });
});

describe("formatDateIST", () => {
  it("shows the India calendar day with the year", () => {
    expect(formatDateIST("2026-11-13T19:00:00Z")).toBe("14 Nov 2026");
    expect(formatDateIST("2026-11-13T18:00:00Z")).toBe("13 Nov 2026");
  });
  it("can drop the year", () => expect(formatDateIST("2026-11-13T19:00:00Z", { year: false })).toBe("14 Nov"));
  it("is empty for nothing or a bad date", () => {
    expect(formatDateIST(null)).toBe("");
    expect(formatDateIST("nope")).toBe("");
  });
});

describe("India time on a UTC machine (the live site's servers)", () => {
  it("the tests run in UTC, like the live site", () => {
    expect(new Date("2026-12-20T00:00:00Z").getTimezoneOffset()).toBe(0);
  });
  it("India-time formatters give India times, not the machine's", () => {
    // 15:30 UTC is 9 pm in India; 19:00 UTC is already the next day there.
    expect(formatDueIST("2026-12-20T15:30:00Z")).toBe("Sun 20 Dec, 9:00 pm");
    expect(closeWords("2026-12-20T15:30:00Z")).toBe("Sun 20 Dec, 9 pm");
    expect(formatDateIST("2026-12-20T19:00:00Z")).toBe("21 Dec 2026");
  });
});
