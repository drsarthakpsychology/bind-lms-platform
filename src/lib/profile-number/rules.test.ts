import { describe, expect, it } from "vitest";
import { freeWorkRead, numberWhy, openAlready, teamNumber, validNumber } from "./rules";

const read = { known: true, told: false, hidden: false };
const s = { role: "student", scope: "full", mobile_number: "9876543210" };

describe("the page about the number", () => {
  it("comes to everybody without a number, and once to everybody who has one", () => {
    expect(numberWhy({ ...s, mobile_number: null }, read)).toBe("missing");
    expect(numberWhy({ ...s, mobile_number: "12345" }, { ...read, told: true })).toBe("missing");
    expect(numberWhy(s, read)).toBe("told");
    expect(numberWhy(s, { ...read, told: true })).toBeNull();
    expect(numberWhy(s, { ...read, hidden: true })).toBeNull();
  });
  it("not to admins; one who only watches lectures has no team, but needs a number", () => {
    expect(numberWhy({ ...s, role: "admin", mobile_number: null }, read)).toBeNull();
    expect(numberWhy({ ...s, scope: "lectures_only" }, read)).toBeNull();
    expect(numberWhy({ ...s, scope: "lectures_only", mobile_number: null }, read)).toBe("missing");
  });
  it("before the database step only a missing number is asked for", () => {
    const none = { known: false, told: false, hidden: false };
    expect([numberWhy(s, none), numberWhy({ ...s, mobile_number: null }, none)]).toEqual([null, "missing"]);
  });
  it("one form for Indian numbers, others with their country code", () => {
    for (const x of ["98765 43210", "+91 98765-43210", "098765 43210", "0091 9876543210"]) expect(validNumber(x)).toBe("9876543210");
    expect(validNumber("+65 9123 4567")).toBe("+6591234567");
    for (const x of ["", null, "12345 67890", "+91 12345 67890", "0000000000"]) expect(validNumber(x)).toBeNull();
  });
  it("the team reads the number, or why there is none", () => {
    expect(teamNumber("9876543210", { told: true, hidden: false })).toEqual({ state: "shown", phone: "9876543210" });
    expect(teamNumber("9876543210", { told: false, hidden: false })).toEqual({ state: "waiting" });
    expect(teamNumber(null, { told: true, hidden: false })).toEqual({ state: "waiting" });
    expect(teamNumber("9876543210", { told: true, hidden: true })).toEqual({ state: "hidden" });
  });
  it("an app that cannot show the page is named, until the number shows", () => {
    expect(teamNumber("9876543210", { told: false, hidden: false, older: true })).toEqual({ state: "older" });
    expect(teamNumber("9876543210", { told: true, hidden: false, older: true }).state).toBe("shown");
    expect(teamNumber("9876543210", { told: true, hidden: true, older: true }).state).toBe("hidden");
  });
  it("a page that only refreshes itself is not cut off, an opened one is asked, and the page itself never slips away", () => {
    const h = { dest: "empty", referer: "https://x.in/doubts", pathname: "/doubts" };
    expect(openAlready(h)).toBe(true);
    expect(openAlready({ ...h, stepShown: true })).toBe(false);
    expect(openAlready({ ...h, dest: "document" })).toBe(false);
    expect(openAlready({ ...h, referer: "https://x.in/dashboard" })).toBe(false);
    expect([freeWorkRead("/study/a"), freeWorkRead("/home"), freeWorkRead("/studyx")]).toEqual([true, false, false]);
  });
});
