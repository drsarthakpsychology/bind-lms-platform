import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { CourseRecord } from "@/lib/app-api/contract";
import { DELETE_PLAN } from "@/lib/people/removal";
import { DATA_GROUPS, LEFT_OUT_TABLES } from "./data-tables";
import { draftLetter } from "./letter";
import { layoutLetter, layoutRecord } from "./pdf";
import { recordLines } from "./words";

const record: CourseRecord = {
  v: 1, name: "Asha Rao", roll: "VIBHA-000042", batch: "Cohort 2", from: "2026-11-05", to: "2027-02-22",
  cases: { done: 10, base: 8, extra: 2 }, attendance: { percent: 82, came: 41, counted: 50 }, assignments: { sent: 5, accepted: 4 },
  tests: { passed: Array.from({ length: 12 }, (_, i) => `A long module title, number ${i + 1}, about assessment`), total: 12, passMark: 80 },
  skills: Array.from({ length: 11 }, (_, i) => ({ name: `Skill with a long name ${i + 1}`, times: 1 })), madeOn: "2027-02-23",
};
const empty: CourseRecord = { ...record, roll: null, batch: null, from: null, to: null, cases: null, attendance: null, assignments: null, tests: null, skills: [] };
const said = (l: ReturnType<typeof layoutRecord>) => l.ops.flatMap((o) => (o.k === "text" ? [o] : []));
const DASH = /[\u2013\u2014]/;

describe("the record", () => {
  it("keeps the 8 and shows the extra beside it; a part with nothing saved is left out", () => {
    expect(recordLines(record).find((l) => l.label === "OPD cases")?.value).toBe("10 of 8 + 2 extra");
    expect(recordLines(empty)).toEqual([]);
  });
  it("fits one page with blank lines to sign, full or empty, and has no dashes", () => {
    for (const r of [record, empty]) {
      const l = layoutRecord(r);
      const lines = said(l);
      expect(lines.map((o) => o.value)).toEqual(expect.arrayContaining(["Name and signature", "Date"]));
      expect(lines.filter((o) => o.value !== "Name and signature" && o.value !== "Date" && !o.value.startsWith("Made on")).every((o) => o.y < 735)).toBe(true);
      expect(lines.some((o) => DASH.test(o.value))).toBe(false);
    }
    expect(said(layoutRecord(record)).map((o) => o.value).join(" ")).toContain("Skill with a long name 11");
  });
});

describe("the letter", () => {
  it("says only what is saved and never signs", () => {
    const full = draftLetter(record, { purpose: "a master's course", addressedTo: "The admissions office" });
    expect(full).toContain("saw 10 OPD cases, attended 82% of the sessions, sent 5 assignments and passed 12 of 12 module tests");
    const bare = draftLetter(empty, { purpose: "a job", addressedTo: "HR" });
    expect(bare).not.toMatch(/During the course|null|undefined/);
    expect(DASH.test(full + bare)).toBe(false);
    expect(said(layoutLetter("Asha Rao", full)).filter((o) => o.value === "Name and signature")).toHaveLength(1);
  });
  it("refuses what would be cut off or left out", () => {
    expect(() => layoutLetter("A", "A line of words here.\n".repeat(120))).toThrow(/longer than one page/);
    expect(() => layoutLetter("A", "नमस्ते")).toThrow(/cannot print/);
  });
});

describe("the data copy covers what is kept", () => {
  it("leaves out the parent's name, phone number and scan", () => {
    const only = DATA_GROUPS.flatMap((g) => g.tables).find((t) => t.table === "parent_consents")!.only!;
    expect(only).toContain("signed_on");
    expect(only.filter((c) => /name|phone|file/.test(c))).toEqual([]);
  });
  it("every table that an account delete clears is in the file, or named as left out", () => {
    const inFile = new Set(DATA_GROUPS.flatMap((g) => g.tables.map((t) => t.table)));
    const missing = [...new Set(DELETE_PLAN.map((s) => s.table))].filter((t) => !inFile.has(t) && !LEFT_OUT_TABLES.includes(t));
    expect(missing).toEqual([]);
  });
});
