import { accessEndDay, day } from "@/admin/format";

describe("Access ends: the day the admin picked", () => {
  it("reads the stored end of day in UTC, like the website", () => {
    // Picked 31 Dec 2026: stored as the end of that day in UTC. In India time that is already 1 Jan.
    expect(accessEndDay("2026-12-31T23:59:59.000Z")).toBe("31 Dec 2026");
    expect(day("2026-12-31T23:59:59.000Z")).toBe("1 Jan 2027");
    expect(accessEndDay("2027-06-30T18:29:59.000Z")).toBe("30 Jun 2027");
    expect(accessEndDay("2027-02-01")).toBe("1 Feb 2027");
  });
  it("nothing for nothing or a bad date", () => {
    expect(accessEndDay(null)).toBe("");
    expect(accessEndDay("soon")).toBe("");
  });
});
