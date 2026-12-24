import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { adminDetailsLine, findPatientDetails as f, findPatientDetailsBy, patientDetailsMessage, patientIn, pdfCheckLines } from "./patient-details";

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
    expect(msg).toBe("Take out the name after \"Name:\" and a phone number. Patients must not be named in your work.");
    expect(msg).not.toMatch(/Asha|98765/);
    expect(patientDetailsMessage([])).toBeNull();
  });

  it("a form's next label is not a name, and a student's own name is fine", () => {
    expect(f("Name: ____ Age: 24")).toEqual([]);
    expect(f("Name:   Age: 24  Sex: M")).toEqual([]);
    expect(f("Name: Asha Patel Age: 24")).toEqual(["name"]);
    expect(findPatientDetailsBy("Riya  Shah", "Name: riya shah\nCase of low mood")).toEqual([]);
    expect(findPatientDetailsBy("Riya Shah", "Name: Asha Shah")).toEqual(["name"]);
    expect(findPatientDetailsBy(null, "Name: Asha")).toEqual(["name"]);
  });

  it("the admin's marks: the kind, never the words", () => {
    expect(adminDetailsLine([])).toBeNull();
    expect(adminDetailsLine(["name", "phone"], "2026-12-01T00:00:00Z")).toBe("Please look: this may hold a patient's name and a phone number.");
    expect(adminDetailsLine(["phone"], "2027-01-05T00:00:00Z")).toBe("Please look: this may hold a phone number. The student chose false alarm.");
    expect(pdfCheckLines(undefined)).toEqual([]);
    expect(pdfCheckLines({ scan: true, found: [] })).toEqual(["Scan, please look"]);
    expect(pdfCheckLines({ scan: false, found: ["email"] })).toEqual(["Please look: this may hold an email address. The student chose false alarm."]);
    expect(patientIn({ patientDetails: ["phone", "odd"] })).toEqual({ patient: ["phone"] });
    expect(patientIn({})).toEqual({});
  });

  it("the app uses the same rules, and nothing here writes to a log", () => {
    const web = readFileSync("src/lib/privacy/patient-details.ts", "utf8");
    expect(readFileSync("apps/mobile/src/lib/patient-details.ts", "utf8")).toBe(web);
    expect(web).not.toMatch(/console\./);
  });
});
