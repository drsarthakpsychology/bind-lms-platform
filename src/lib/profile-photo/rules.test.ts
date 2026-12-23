import { describe, expect, it } from "vitest";
import { appCanPhoto, examPage, freeAppRequest, freePage, indiaDay, maySeePhoto, pageAlreadyOpen, photoAsk, type PhotoRow } from "./rules";

const NOW = Date.parse("2026-12-23T07:00:00Z");
const student = { role: "student", scope: "full" };
const row = (r: Partial<PhotoRow> = {}): PhotoRow => ({ path: null, version: null, ask_again_at: null, later_on: null, ...r });
const read = (r: PhotoRow | null, known = true) => ({ known, row: r });

describe("who is asked for a photo", () => {
  it("a student with none, and one asked for a clearer one", () => {
    expect(photoAsk(student, read(null), NOW)).toEqual({ why: "first" });
    expect(photoAsk(student, read(row({ path: "a/b" })), NOW)).toBeNull();
    expect(photoAsk(student, read(row({ path: "a/b", ask_again_at: "2026-12-22T00:00:00Z" })), NOW)).toEqual({ why: "clearer" });
  });
  it("never admins, former students or people who only watch a lecture", () => {
    for (const p of [{ role: "admin" }, { role: "view_admin" }, { role: "alumni" }, { role: "student", scope: "lectures_only" }]) expect(photoAsk(p, read(null), NOW)).toBeNull();
  });
  it("nobody when the table is missing or unreadable", () => expect(photoAsk(student, read(null, false), NOW)).toBeNull());
  it("a failed upload lets them carry on today only, by India's date", () => {
    expect(photoAsk(student, read(row({ later_on: "2026-12-23" })), NOW)).toBeNull();
    expect(photoAsk(student, read(row({ later_on: "2026-12-23" })), NOW + 24 * 3600_000)).toEqual({ why: "first" });
    expect(indiaDay(Date.parse("2026-12-23T19:00:00Z"))).toBe("2026-12-24");
  });
});

describe("what stays open without a photo", () => {
  it("scanning in, but not the pages around it", () => {
    expect(freePage("/attendance/scan")).toBe(true);
    for (const p of ["/attendance", "/attendance/scanner", "/dashboard", "/study"]) expect(freePage(p)).toBe(false);
  });
  it("an exam paper's own page, not the list or the results", () => {
    expect(examPage("/prep/mock/full")).toBe(true);
    for (const p of ["/prep/mock", "/prep/mock/result/x", "/prep/mock/result", "/prep"]) expect(examPage(p)).toBe(false);
  });
  it("a work page that refreshes itself, not a visit, a reload or arriving from elsewhere", () => {
    const pathname = "/courses/c/lessons/l";
    const same = "https://v.com/courses/c/lessons/l?x=1";
    expect(pageAlreadyOpen({ dest: "empty", referer: same, pathname })).toBe(true);
    expect(pageAlreadyOpen({ dest: "document", referer: same, pathname })).toBe(false);
    expect(pageAlreadyOpen({ dest: "empty", referer: "https://v.com/login", pathname })).toBe(false);
    expect(pageAlreadyOpen({ dest: "empty", referer: null, pathname })).toBe(false);
    expect(pageAlreadyOpen({ dest: "empty", referer: same, pathname, stepShown: true })).toBe(false);
    expect(pageAlreadyOpen({ dest: "empty", referer: "https://v.com/dashboard", pathname: "/dashboard" })).toBe(false);
  });
});

describe("the app", () => {
  it("old builds do not say they have the photo screen", () => {
    expect(appCanPhoto(null)).toBe(false);
    expect(appCanPhoto("")).toBe(false);
    expect(appCanPhoto("other, photo")).toBe(true);
  });
  it("sending work, scanning, exams and the account always go through; opening the rest does not", () => {
    for (const p of ["/save", "/clinic/scan", "/assignments/a/uploads", "/prep/mock", "/study/marks"]) expect(freeAppRequest("POST", p)).toBe(true);
    for (const p of ["/me", "/config", "/clinic/today", "/clinic/attendance", "/prep/mock", "/prep/mock/result/1", "/people/x/photo"]) expect(freeAppRequest("GET", p)).toBe(true);
    for (const p of ["/home", "/study/modules", "/courses", "/clinic/opd", "/me-other", "/library/cases"]) expect(freeAppRequest("GET", p)).toBe(false);
  });
});

describe("who may see a photo", () => {
  const mates = new Set(["mate"]);
  it("the person, admins and their OPD team; nobody else", () => {
    expect(maySeePhoto({ id: "a", role: "student" }, "a", new Set())).toBe(true);
    expect(maySeePhoto({ id: "a", role: "student" }, "mate", mates)).toBe(true);
    expect(maySeePhoto({ id: "a", role: "student" }, "other", mates)).toBe(false);
    expect(maySeePhoto({ id: "a", role: "alumni" }, "other", new Set())).toBe(false);
    expect(maySeePhoto({ id: "x", role: "admin" }, "other", new Set())).toBe(true);
    expect(maySeePhoto({ id: "x", role: "view_admin" }, "other", new Set())).toBe(true);
  });
});
