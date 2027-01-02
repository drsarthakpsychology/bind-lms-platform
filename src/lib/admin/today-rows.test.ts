import { describe, expect, it } from "vitest";
import { alsoRows, giveDayHref } from "./today-rows";

const none = { doubts: 0, replies: 0, newEnquiries: 0, enquiries: 0, calls: 0 };

describe("admin Today, what waits beside the queue", () => {
  it("leaves zero out and keeps what could not be counted", () => {
    expect(alsoRows({ ...none, doubts: 4, enquiries: null }, true).map((r) => [r.label, r.count])).toEqual([["Follow-ups", null], ["Doubts", 4]]);
  });
  it("each opens its own page", () => {
    expect(alsoRows({ doubts: 1, replies: 1, newEnquiries: 1, enquiries: 1, calls: 1 }, true).map((r) => r.href)).toEqual(["/admin/calls", "/admin/people?view=new", "/admin/people?view=follow-up", "/admin/doubts?view=open&kind=doubt", "/admin/emails?folder=inbox"]);
  });
  it("the day picker opens with the student picked", () => {
    expect(giveDayHref("c", "u")).toBe("/admin/clinic/opd-day?cohort=c&student=u");
  });
});
