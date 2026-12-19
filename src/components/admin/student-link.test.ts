import { describe, expect, it } from "vitest";

import { studentHref } from "./student-link";

describe("studentHref", () => {
  it("opens the Clinic tab for the cohort on screen", () => {
    expect(studentHref("u1", { tab: "clinic", cohort: "c1" })).toBe("/admin/students/u1?tab=clinic&cohort=c1");
  });
  it("leaves the address plain for the overview", () => {
    expect(studentHref("u1")).toBe("/admin/students/u1");
    expect(studentHref("u1", { tab: "overview", cohort: null })).toBe("/admin/students/u1");
  });
});
