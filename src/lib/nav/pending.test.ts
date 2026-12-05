// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STUCK_MS, getPendingNav, isRepeatPress, navDone, navKey, navStart, notePress, resetPendingNav, subscribePendingNav } from "./pending";

beforeEach(() => {
  resetPendingNav();
  window.history.replaceState(null, "", "/dashboard");
});
afterEach(() => {
  vi.useRealTimers();
  resetPendingNav();
});

describe("pending page change", () => {
  it("starts at once for another page of this site and tells listeners", () => {
    const seen = vi.fn();
    subscribePendingNav(seen);
    navStart("/study?tab=map");
    expect(getPendingNav()).toMatchObject({ key: "/study?tab=map", path: "/study" });
    expect(seen).toHaveBeenCalledTimes(1);
    navDone();
    expect(getPendingNav()).toBeNull();
    expect(seen).toHaveBeenCalledTimes(2);
  });

  it("ignores the same page, a #part on it and other sites", () => {
    navStart("/dashboard");
    navStart("/dashboard#today");
    navStart("https://example.org/x");
    expect(getPendingNav()).toBeNull();
    expect(navKey("https://example.org/x")).toBeNull();
  });

  it("a second tap on the same loading page is a repeat; a different page is not", () => {
    navStart("/courses");
    expect(isRepeatPress("/courses")).toBe(true);
    expect(isRepeatPress("/prep")).toBe(false);
    navDone();
    expect(isRepeatPress("/courses")).toBe(false);
  });

  it("marks the pressed link while its page loads and clears it on arrival", () => {
    const a = document.createElement("a");
    a.href = "/prep";
    document.body.append(a);
    notePress(a, "/prep");
    navStart("/prep");
    expect(a.hasAttribute("data-nav-pending")).toBe(true);
    navDone();
    expect(a.hasAttribute("data-nav-pending")).toBe(false);
    a.remove();
  });

  it("a page change that never lands clears itself, so nothing stays dimmed", () => {
    vi.useFakeTimers();
    navStart("/games");
    vi.advanceTimersByTime(STUCK_MS + 1);
    expect(getPendingNav()).toBeNull();
  });
});
