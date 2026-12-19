import { describe, expect, it } from "vitest";

import { byName, chipCounts, chipFrom, countLine, findIn, findUrl, fold, matchesPerson, type FindChip } from "./find";

/**
 * The same cases must pass in the app's copy of this matcher
 * (apps/mobile/src/admin/find.ts) once it exists.
 */

const asha = { name: "Asha Rao", roll: "VB-023", email: "asha.rao@example.com", phone: "+91 98250 12345" };

describe("matchesPerson", () => {
  it("two letters find a student by the start of any word of the name", () => {
    expect(matchesPerson(asha, "as")).toBe(true);
    expect(matchesPerson(asha, "ra")).toBe(true);
    expect(matchesPerson({ name: "Kiran Asthana" }, "as")).toBe(true);
  });

  it("does not match the middle of a word", () => {
    expect(matchesPerson({ name: "Prakash Mehta" }, "as")).toBe(false);
    expect(matchesPerson({ name: "Prakash Mehta" }, "sh")).toBe(false);
  });

  it("ignores case, accents, dots and extra spaces", () => {
    expect(matchesPerson({ name: "Dr. Zoë D'Souza" }, "  ZOE  ")).toBe(true);
    expect(matchesPerson({ name: "Dr. Zoë D'Souza" }, "souza")).toBe(true);
    expect(matchesPerson({ name: "A. K. Rao" }, "a k rao")).toBe(true);
  });

  it("every word typed must match, in any order", () => {
    expect(matchesPerson(asha, "rao as")).toBe(true);
    expect(matchesPerson(asha, "asha mehta")).toBe(false);
  });

  it("matches a name typed without its space", () => {
    expect(matchesPerson(asha, "ashar")).toBe(true);
    expect(matchesPerson(asha, "ashax")).toBe(false);
  });

  it("matches the roll, with or without its dash", () => {
    expect(matchesPerson(asha, "vb")).toBe(true);
    expect(matchesPerson(asha, "VB-023")).toBe(true);
    expect(matchesPerson(asha, "vb023")).toBe(true);
    expect(matchesPerson(asha, "023")).toBe(true);
  });

  it("matches the email by the start of a part, or by a typed address", () => {
    expect(matchesPerson({ name: "Unnamed", email: "dev.patel@example.com" }, "pat")).toBe(true);
    expect(matchesPerson({ name: "Unnamed", email: "dev.patel@example.com" }, "dev.patel@")).toBe(true);
    expect(matchesPerson({ name: "Unnamed", email: "dev.patel@example.com" }, "@example")).toBe(true);
    expect(matchesPerson({ name: "Unnamed", email: "dev.patel@example.com" }, "atel")).toBe(false);
  });

  it("matches a phone number typed any way, from three digits", () => {
    expect(matchesPerson(asha, "98250")).toBe(true);
    expect(matchesPerson(asha, "98250 123")).toBe(true);
    expect(matchesPerson(asha, "+91-98250")).toBe(true);
    expect(matchesPerson(asha, "12345")).toBe(true);
    expect(matchesPerson(asha, "777")).toBe(false);
    expect(matchesPerson({ name: "No Phone" }, "982")).toBe(false);
  });

  it("an empty query matches everyone; a person with nothing matches nothing typed", () => {
    expect(matchesPerson({}, "")).toBe(true);
    expect(matchesPerson({}, "   ")).toBe(true);
    expect(matchesPerson({ name: null, roll: null }, "a")).toBe(false);
  });

  it("fold", () => {
    expect(fold("  Dr.  Zoë_D'Souza ")).toBe("dr zoe d souza");
    expect(fold(null)).toBe("");
  });
});

type Row = { name: string | null; in: boolean };
const rows: Row[] = [
  { name: "Dev Shah", in: false },
  { name: "asha Rao", in: true },
  { name: null, in: false },
  { name: "Asha Iyer", in: false },
];
const chips: FindChip<Row>[] = [{ id: "all", label: "Everyone" }, { id: "missing", label: "Missing", test: (r) => !r.in }];
const person = (r: Row) => ({ name: r.name });

describe("the list", () => {
  it("sorts by name whatever the case, no name last", () => {
    expect([...rows].sort(byName).map((r) => r.name)).toEqual(["Asha Iyer", "asha Rao", "Dev Shah", null]);
    expect([{ name: "Batch 10" }, { name: "Batch 2" }].sort(byName).map((r) => r.name)).toEqual(["Batch 2", "Batch 10"]);
  });

  it("counts each chip over the whole list", () => {
    expect(chipCounts(rows, chips)).toEqual({ all: 4, missing: 3 });
  });

  it("narrows by chip and by query together, keeping the order given", () => {
    expect(findIn(rows, { query: "as", chip: "all", chips, person }).map((r) => r.name)).toEqual(["asha Rao", "Asha Iyer"]);
    expect(findIn(rows, { query: "as", chip: "missing", chips, person }).map((r) => r.name)).toEqual(["Asha Iyer"]);
    expect(findIn(rows, { chip: "missing", chips, person })).toHaveLength(3);
    expect(findIn(rows, { chip: "no-such-chip", chips, person })).toHaveLength(4);
  });

  it("keeps a held row on screen whatever the filters say", () => {
    const out = findIn(rows, { query: "dev", chip: "missing", chips, person, keep: (r) => r.name === "asha Rao" });
    expect(out.map((r) => r.name)).toEqual(["Dev Shah", "asha Rao"]);
  });

  it("words the count", () => {
    expect(countLine(150, 150)).toBe("150 students");
    expect(countLine(1, 1)).toBe("1 student");
    expect(countLine(32, 150)).toBe("32 of 150");
    expect(countLine(0, 150)).toBe("0 of 150");
    expect(countLine(3, 3, { one: "session", many: "sessions" })).toBe("3 sessions");
  });

  it("reads a chip from the address, falling back when it names none", () => {
    expect(chipFrom("missing", chips, "all")).toBe("missing");
    expect(chipFrom("nope", chips, "all")).toBe("all");
    expect(chipFrom(undefined, chips, "all")).toBe("all");
  });

  it("writes the state into the address and keeps other parameters", () => {
    expect(findUrl("/admin/clinic/session/1", "cohort=c1", { query: " as ", chip: "missing", defaultChip: "all" })).toBe("/admin/clinic/session/1?cohort=c1&q=as&show=missing");
    expect(findUrl("/admin/clinic/session/1", "cohort=c1&q=as&show=missing", { query: "", chip: "all", defaultChip: "all" })).toBe("/admin/clinic/session/1?cohort=c1");
    expect(findUrl("/x", "", { query: "", chip: "all", defaultChip: "all" })).toBe("/x");
  });
});
