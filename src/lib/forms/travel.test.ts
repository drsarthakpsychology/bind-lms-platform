import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateFieldDefs } from "./fields";
import { HELD_FIELDS, matchPartners, sameAsLast, travelAnswers, travelBody, travelErrors, TRAVEL_FIELDS } from "./travel";

const P = [
  { userId: "1", name: "Asha Kumari", roll: "VSP 12" },
  { userId: "2", name: "Ravi Shah", roll: "VSP-13" },
  { userId: "3", name: "Ravi Mehta", roll: "VSP-14" },
  { userId: "4", name: "Anand Rao", roll: null },
];

describe("travel", () => {
  it("the questions are good form questions", () => {
    expect(validateFieldDefs(TRAVEL_FIELDS).ok).toBe(true);
    expect(validateFieldDefs(HELD_FIELDS).ok).toBe(true);
  });

  it("finds the partner by roll, full name or a first name only one has, never by guessing", () => {
    const m = (s: string) => matchPartners(s, P, "1").map((p) => p.userId);
    expect(m("vsp 13")).toEqual(["2"]);
    expect(m("Ravi Mehta and Anand")).toEqual(["3", "4"]);
    expect(m("Ravi")).toEqual([]);
    expect(m("Asha Kumari")).toEqual([]);
    expect(matchPartners(null, P, "1")).toEqual([]);
  });

  it("goes to the server and back unchanged; coming alone drops the partner", () => {
    const b = travelBody("2027-01-05", { with: "Yes", partner: " Asha ", guests: "2", return_on: "2027-01-06", return_time: "18:30" });
    expect(b).toEqual({ date: "2027-01-05", partner: "Asha", guests: 2, returnOn: "2027-01-06", returnTime: "18:30", note: null });
    expect(travelAnswers({ ...b, filled: true, held: null })).toEqual({ with: "Yes", partner: "Asha", guests: "2", return_on: "2027-01-06", return_time: "18:30" });
    expect(travelBody("2027-01-05", { with: "No", partner: "Asha", guests: "0" }).partner).toBeNull();
    expect(Object.keys(travelErrors("2027-01-05", { return_on: "2027-01-04", guests: "11" }))).toEqual(["return_on", "guests"]);
  });

  it("the app has the same files", () => {
    for (const f of ["fields", "phone", "travel"]) expect(readFileSync(`apps/mobile/src/forms/${f}.ts`, "utf8"), f).toBe(readFileSync(`src/lib/forms/${f}.ts`, "utf8"));
  });
});

describe("same as last time", () => {
  const last = { date: "2027-01-05", partner: "Asha", returnOn: "2027-01-06", returnTime: "18:30", guests: 1, note: "Bringing a chair", filled: true, held: null };
  it("moves the way back with the day, drops the note, and trusts the admin's partner first", () => {
    expect(sameAsLast(last, "2027-01-30")).toEqual({ date: "2027-01-30", partner: "Asha", returnOn: "2027-01-31", returnTime: "18:30", guests: 1, note: null });
    expect(sameAsLast({ ...last, returnOn: null }, "2027-01-30", ["Ravi"])).toMatchObject({ partner: "Ravi", returnOn: null });
  });
  it("a new form starts with the partner filled in", () => {
    expect(travelAnswers(undefined, ["Ravi", "Mira"])).toEqual({ with: "Yes", partner: "Ravi, Mira", guests: "0" });
    expect(travelAnswers(undefined)).toEqual({ guests: "0" });
  });
});
