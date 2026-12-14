import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/motion", () => ({ motion: { span: "span" }, useReducedMotion: () => false }));

import { FULL_PREFETCH, tabPrefetch } from "./bottom-tab-bar";

describe("tab prefetch", () => {
  it("hubs with no personal numbers are fetched whole ahead of the tap", () => {
    for (const href of ["/learn", "/practise", "/me", "/admin/more"]) expect(tabPrefetch(href)).toBe(true);
  });

  it("Home and pages with progress or counts keep the default (their loading shape first)", () => {
    for (const href of ["/dashboard", "/study", "/courses", "/prep", "/notifications", "/doubts", "/admin", "/admin/students", "/practice"]) {
      expect(tabPrefetch(href)).toBeUndefined();
      expect(FULL_PREFETCH.has(href)).toBe(false);
    }
  });
});
