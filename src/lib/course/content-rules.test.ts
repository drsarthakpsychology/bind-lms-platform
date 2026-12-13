import { describe, expect, it } from "vitest";
import { decideContentAccess } from "./content-rules";
import { NO_ACCESS_DATA, type StudentAccess } from "@/lib/cohorts/rules";

const inCohort: StudentAccess = { cohortIds: ["c1"], cohortLessonIds: new Set(["L1"]), grantedLessonIds: new Set() };
const base = { isAdmin: false, published: true, lecturesOnly: false, enrolled: false, access: NO_ACCESS_DATA, lessonId: null as string | null };

describe("decideContentAccess", () => {
  it("cohort member with no enrolment opens content of a shared lecture", () => {
    expect(decideContentAccess({ ...base, access: inCohort, lessonId: "L1" })).toBe(true);
  });
  it("but not of a lecture shared with another cohort only, enrolled or not", () => {
    expect(decideContentAccess({ ...base, access: inCohort, lessonId: "L2" })).toBe(false);
    expect(decideContentAccess({ ...base, access: inCohort, lessonId: "L2", enrolled: true })).toBe(false);
  });
  it("a grant opens one lecture", () => {
    expect(decideContentAccess({ ...base, access: { ...inCohort, grantedLessonIds: new Set(["L9"]) }, lessonId: "L9" })).toBe(true);
  });
  it("course-wide content: a cohort lecture in the course is enough", () => {
    expect(decideContentAccess({ ...base, access: inCohort, courseLessonIds: new Set(["L1"]) })).toBe(true);
    expect(decideContentAccess({ ...base, access: inCohort, courseLessonIds: new Set() })).toBe(false);
  });
  it("people in no cohort keep the enrolment rule", () => {
    expect(decideContentAccess({ ...base, lessonId: "L1" })).toBe(false);
    expect(decideContentAccess({ ...base, lessonId: "L1", enrolled: true })).toBe(true);
    expect(decideContentAccess({ ...base, enrolled: true })).toBe(true);
  });
  it("lectures-only accounts unchanged", () => {
    expect(decideContentAccess({ ...base, lessonId: "L1", lecturesOnly: true })).toBe(true);
  });
  it("unpublished course: no, admin: yes", () => {
    expect(decideContentAccess({ ...base, published: false, enrolled: true })).toBe(false);
    expect(decideContentAccess({ ...base, isAdmin: true, published: false })).toBe(true);
  });
});
