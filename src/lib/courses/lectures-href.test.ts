import { describe, expect, it } from "vitest";

import { lecturesHrefFor } from "./lectures-href";
import { withLecturesHref } from "@/components/navigation/nav-config";

describe("where Lectures opens", () => {
  it("one course: that course; none or several: the list", () => {
    expect(lecturesHrefFor([{ id: "c1" }])).toBe("/courses/c1");
    expect(lecturesHrefFor([])).toBe("/courses");
    expect(lecturesHrefFor([{ id: "a" }, { id: "b" }])).toBe("/courses");
  });

  it("menu items: only /courses items change, they keep matching /courses and their own extra paths", () => {
    const items = [
      { href: "/dashboard", label: "Home" },
      { href: "/courses", label: "Lectures", match: ["/courses", "/assignments"] },
    ];
    const out = withLecturesHref(items, "/courses/c1");
    expect(out[0]).toBe(items[0]);
    expect(out[1]).toEqual({ href: "/courses/c1", label: "Lectures", match: ["/courses", "/assignments"] });
    expect(withLecturesHref(items, "/courses")).toBe(items);
    expect(withLecturesHref(items, undefined)).toBe(items);
    // Anything that is not a course address is ignored.
    expect(withLecturesHref(items, "https://example.com")).toBe(items);
  });
});
