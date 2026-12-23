import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findPatientDetails as f, patientDetailsMessage } from "./patient-details";

describe("patient details", () => {
  it("finds each kind", () => {
    expect(f("call 98765 43210")).toEqual(["phone"]);
    expect(f("+91-9876543210")).toEqual(["phone"]);
    expect(f("ph 09876543210")).toEqual(["phone"]);
    expect(f("९८७६५४३२१०")).toEqual(["phone"]);
    expect(f("+44 20 7946 0958")).toEqual(["phone"]);
    expect(f("a.b@gmail.com")).toEqual(["email"]);
    expect(f("2345 6789 0123")).toEqual(["id"]);
    expect(f("234567890123")).toEqual(["id"]);
    expect(f("ABCDE1234F")).toEqual(["id"]);
    for (const n of ["Name: Asha", "patient's name - Asha K", "  Patient Name : R", "- Father name: Mohan", "Name of patient: Asha"]) expect(f(`Age 24\n${n}`), n).toEqual(["name"]);
    expect(f("Name: Asha", "asha@x.in")).toEqual(["name", "email"]);
  });

  it("leaves ordinary clinical text alone", () => {
    for (const ok of [
      "24 year old man, low mood for 6 months. HAM-D 18, YMRS 4.",
      "Seen on 23-12-2026 at 10:30. BP 120/80, pulse 78.",
      "Brand name: not asked",
      "He could name: three animals",
      "Name: not written",
      "Name: ____",
      "Lithium 0.8 mmol/L, TSH 2.45, platelets 250000",
      "Slept 4 5 6 7 hours over the days",
      "", 
    ]) expect(f(ok), ok).toEqual([]);
    expect(f(null, undefined)).toEqual([]);
  });

  it("says what to take out, never the text", () => {
    const msg = patientDetailsMessage(f("Name: Asha\n9876543210"))!;
    expect(msg).toBe("Take out a name, on a line that starts with Name: and a phone number. Patients must not be named in your work.");
    expect(msg).not.toMatch(/Asha|98765/);
    expect(patientDetailsMessage([])).toBeNull();
  });

  it("the app uses the same rules, and nothing here writes to a log", () => {
    const web = readFileSync("src/lib/privacy/patient-details.ts", "utf8");
    expect(readFileSync("apps/mobile/src/lib/patient-details.ts", "utf8")).toBe(web);
    expect(web).not.toMatch(/console\./);
  });
});
