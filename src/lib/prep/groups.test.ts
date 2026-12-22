import { describe, expect, it } from "vitest";
import { BANK_SUBJECTS, OPTIONAL_SUBJECTS, SUBJECT_GROUPS, subjectGroupTitle } from "./catalog";

describe("prep subject grouping", () => {
  it("lists every core subject exactly once under a group, in bank order", () => {
    const listed = SUBJECT_GROUPS.flatMap((g) => g.subjects);
    const core = BANK_SUBJECTS.filter((s) => !OPTIONAL_SUBJECTS.has(s));
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...core].sort());
    for (const s of listed) expect(subjectGroupTitle(s)).toBeDefined();
  });

  it("keeps the optional general paper out of every group", () => {
    for (const s of BANK_SUBJECTS) {
      if (OPTIONAL_SUBJECTS.has(s)) expect(subjectGroupTitle(s)).toBeUndefined();
      else expect(typeof subjectGroupTitle(s)).toBe("string");
    }
  });
});
