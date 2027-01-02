import { describe, expect, it } from "vitest";
import { alsoRows, giveDayHref } from "./today-rows";

const none = { doubts: 0, replies: 0, toCall: { people: 0, colleges: 0 }, calls: 0 };

describe("admin Today, what waits beside the queue", () => {
  it("leaves zero out and keeps what could not be counted", () => {
    expect(alsoRows({ ...none, doubts: 4, toCall: null }, true).map((r) => [r.label, r.count])).toEqual([["To call today", null], ["Doubts", 4]]);
  });
  it("each opens its own page", () => {
    expect(alsoRows({ doubts: 1, replies: 1, toCall: { people: 1, colleges: 0 }, calls: 1 }, true).map((r) => r.href)).toEqual(["/admin/calls", "/admin/people", "/admin/doubts?view=open&kind=doubt", "/admin/emails?folder=inbox"]);
  });
  it("people and colleges to call are one row, in numbers and without names", () => {
    expect(alsoRows({ ...none, toCall: { people: 3, colleges: 2 } }, true)).toEqual([{ key: "toCall", label: "To call today", detail: "3 people and 2 colleges", count: 5, href: "/admin/people" }]);
    expect(alsoRows({ ...none, toCall: { people: 0, colleges: 1 } }, true)[0]).toMatchObject({ detail: "1 college", href: "/admin/people/colleges" });
  });
  it("the day picker opens with the student picked", () => {
    expect(giveDayHref("c", "u")).toBe("/admin/clinic/opd-day?cohort=c&student=u");
  });
});
