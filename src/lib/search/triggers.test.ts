// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { searchKey } from "./triggers";

const slash = { key: "/", metaKey: false, ctrlKey: false, altKey: false, target: null };
describe('"/" opens the big search', () => {
  afterEach(() => (document.body.innerHTML = ""));
  it("unless the page has a list box of its own; Ctrl K always does", () => {
    expect(searchKey(slash)).toBe("open");
    document.body.innerHTML = "<div data-list-finder><input /></div>";
    expect(searchKey(slash)).toBeNull();
    expect(searchKey({ ...slash, key: "k", ctrlKey: true })).toBe("toggle");
    document.body.innerHTML = "<div data-list-finder><input disabled /></div>";
    expect(searchKey(slash)).toBe("open");
  });
});
