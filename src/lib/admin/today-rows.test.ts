import { describe, expect, it } from "vitest";
import { waitingRows, waitingTotal } from "./today-rows";

const none = { submissions: 0, doubts: 0, concerns: 0, replies: 0, enquiries: 0, failedEmails: 0 };
const c = (id: string, o = {}) => ({ id, name: `Cohort ${id}`, requests: 0, papers: 0, heldUp: 0, ...o });

describe("admin Today, waiting list", () => {
  it("leaves zero out, keeps what could not be counted, adds up the rest", () => {
    const rows = waitingRows([c("2", { requests: 3, papers: null })], { ...none, doubts: 4 }, true);
    expect(rows.map((r) => [r.label, r.count])).toEqual([["Requests", 3], ["Case PDFs", null], ["Doubts", 4]]);
    expect(waitingTotal(rows)).toBe(7);
  });
  it("held up today comes first and opens the Travel page", () => {
    expect(waitingRows([c("2", { requests: 1, heldUp: 2 })], none, true)[0]).toMatchObject({ label: "Held up today", count: 2, href: "/admin/clinic/travel?cohort=2" });
  });
  it("names the batch only when there is more than one, and opens that batch", () => {
    expect(waitingRows([c("2", { requests: 1 })], none, true)[0]).toMatchObject({ label: "Requests", href: "/admin/clinic/requests?cohort=2" });
    expect(waitingRows([c("2"), c("3", { requests: 1 })], none, true)[0]).toMatchObject({ label: "Requests, Cohort 3", href: "/admin/clinic/requests?cohort=3" });
  });
});
