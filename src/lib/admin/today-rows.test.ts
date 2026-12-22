import { describe, expect, it } from "vitest";
import { waitingRows, waitingTotal } from "./today-rows";

const none = { submissions: 0, doubts: 0, concerns: 0, replies: 0, enquiries: 0, failedEmails: 0 };
const c = (id: string, o = {}) => ({ id, name: `Cohort ${id}`, leave: 0, daysOff: 0, changes: 0, online: 0, papers: 0, ...o });

describe("admin Today, waiting list", () => {
  it("leaves zero out, keeps what could not be counted, adds up the rest", () => {
    const rows = waitingRows([c("2", { leave: 3, papers: null })], { ...none, doubts: 4 }, true);
    expect(rows.map((r) => [r.label, r.count])).toEqual([["Leave", 3], ["Case PDFs", null], ["Doubts", 4]]);
    expect(waitingTotal(rows)).toBe(7);
  });
  it("names the batch only when there is more than one, and opens that batch", () => {
    expect(waitingRows([c("2", { online: 1 })], none, true)[0]).toMatchObject({ label: "Online", href: "/admin/clinic/online?cohort=2" });
    expect(waitingRows([c("2"), c("3", { online: 1 })], none, true)[0]).toMatchObject({ label: "Online, Cohort 3", href: "/admin/clinic/online?cohort=3" });
  });
});
