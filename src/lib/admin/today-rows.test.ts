import { describe, expect, it } from "vitest";
import { waitingRows, waitingTotal, whoLine } from "./today-rows";

const none = { submissions: 0, written: 0, doubts: 0, concerns: 0, replies: 0, enquiries: 0, failedEmails: 0 };
const c = (id: string, o = {}) => ({ id, name: `Cohort ${id}`, requests: 0, papers: 0, heldUp: 0, ...o });

describe("admin Today, waiting list", () => {
  it("leaves zero out, keeps what could not be counted, adds up the rest", () => {
    const rows = waitingRows([c("2", { requests: 3, papers: null })], { ...none, doubts: 4 }, true);
    expect(rows.map((r) => [r.label, r.count])).toEqual([["Requests", 3], ["Papers of offline cases", null], ["Doubts", 4]]);
    expect(waitingTotal(rows)).toBe(7);
  });
  it("written answers sent for marking are waiting work too", () => {
    expect(waitingRows([], { ...none, written: 2 }, true)).toMatchObject([{ label: "Written answers", count: 2, href: "/admin/submissions/written" }]);
  });
  it("says who is waiting: three names, then how many more things", () => {
    const [a, b, d, e] = ["Asha", "Dev", "Diya", "Esha"].map((name, i) => ({ userId: `u${i}`, name }));
    expect(whoLine([a, a, b, d, e], 5)).toBe("Asha, Dev, Diya and 1 more");
    expect(whoLine([a, b], 2)).toBe("Asha, Dev");
    expect(whoLine([{ userId: "x", name: null }], 1)).toBeUndefined();
    expect(waitingRows([c("2", { requests: 2, who: { requests: [a, b] } })], none, true)[0]).toMatchObject({ who: "Asha, Dev" });
  });
  it("held up today comes first and opens the Travel page", () => {
    expect(waitingRows([c("2", { requests: 1, heldUp: 2 })], none, true)[0]).toMatchObject({ label: "Held up today", count: 2, href: "/admin/clinic/travel?cohort=2" });
  });
  it("a student who needs an OPD day is named and opens the day picker with them picked; several open Requests", () => {
    const asha = { userId: "u1", name: "Asha" };
    expect(waitingRows([c("2", { needsDay: [asha] })], none, true)).toMatchObject([{ label: "Asha needs an OPD day", count: 1, href: "/admin/clinic/opd-day?cohort=2&student=u1" }]);
    expect(waitingRows([c("2", { needsDay: [asha, { userId: "u2", name: "Dev" }] })], none, true)).toMatchObject([{ label: "Students who need an OPD day", count: 2, href: "/admin/clinic/requests?cohort=2" }]);
  });
  it("names the batch only when there is more than one, and opens that batch", () => {
    expect(waitingRows([c("2", { requests: 1 })], none, true)[0]).toMatchObject({ label: "Requests", href: "/admin/clinic/requests?cohort=2" });
    expect(waitingRows([c("2"), c("3", { requests: 1 })], none, true)[0]).toMatchObject({ label: "Requests, Cohort 3", href: "/admin/clinic/requests?cohort=3" });
  });
});
