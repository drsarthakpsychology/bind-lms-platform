import { describe, expect, it } from "vitest";
import { filledNotListed } from "./board-list";
import { listResultLine, nameMatches, parseEmails, prefsSummaryLine } from "./opd-list-logic";

describe("OPD list words", () => {
  it("reads emails one per line or with commas, lower case, once each, and names what is not an email", () => {
    expect(parseEmails("A@x.com, b@y.org\n\na@x.com; nope")).toEqual({ emails: ["a@x.com", "b@y.org"], bad: ["nope"] });
  });
  it("says what happened in one line", () => {
    expect(listResultLine({ changed: 23, notFound: ["a@b.com"], notInCohort: [] }, true)).toBe("Added 23. Not found: a@b.com (no account).");
    expect(listResultLine({ changed: 1, notFound: [], notInCohort: ["c@d.com"] }, false, ["x"])).toBe("Taken off 1. Not in this cohort: c@d.com. Not an email: x.");
    expect(prefsSummaryLine({ onList: 23, filled: 5, waiting: 18 })).toBe("On the OPD list: 23. Filled: 5. Waiting: 18.");
  });
  it("the typed name ignores case and spacing", () => {
    expect(nameMatches("cohort 2", "Cohort 2")).toBe(true);
    expect(nameMatches("Cohort", "Cohort 2")).toBe(false);
  });
  it("lists students who filled but are not ticked", () => {
    const rows = [{ onList: true, prefs: "filled" as const }, { onList: null, prefs: "filled" as const }, { onList: false, prefs: "waiting" as const }, { onList: false, prefs: "filled" as const }];
    expect(filledNotListed(rows)).toEqual([rows[1], rows[3]]);
  });
});
